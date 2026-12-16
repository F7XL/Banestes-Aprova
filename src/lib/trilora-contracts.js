const LIMITS = Object.freeze({
  query: 180, title: 300, excerpt: 1200, content: 40000, sources: 20, alternatives: 5,
});
const ALLOWED_STAGES = new Set([
  'pesquisar_e_validar', 'mapear_edital', 'gerar_aula', 'gerar_questoes', 'executar_pipeline_topico',
]);

export function cleanText(value, maxLength = 1200) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<\/?(?:script|iframe|object|embed)[^>]*>/gi, '')
    .trim().slice(0, maxLength);
}

function isPublicIpv4(host) {
  const parts = host.split('.');
  if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part) || Number(part) > 255)) return null;
  const [a,b] = parts.map(Number);
  return !(a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127));
}

export function validateSourceUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port && url.port !== '443') return null;
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return null;
    if (host.includes(':')) return null; // Reject IPv6 literals, including mapped and ULA ranges.
    const ipv4 = isPublicIpv4(host);
    if (ipv4 === false || ipv4 === null && /^\d+(\.\d+){3}$/.test(host)) return null;
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

export function validateResearchRequest(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'invalid_payload' };
  const query = cleanText(input.query, LIMITS.query).replace(/\s+/g, ' ');
  const kind = input.kind === 'exam' ? 'exam' : input.kind === 'edital' ? 'edital' : null;
  if (query.length < 2) return { ok: false, error: 'invalid_query' };
  if (!kind) return { ok: false, error: 'invalid_kind' };
  return { ok: true, value: { query, kind } };
}

export function validatePipelineAction(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'invalid_payload' };
  if (!ALLOWED_STAGES.has(input.stage)) return { ok: false, error: 'invalid_stage' };
  if (typeof input.idempotencyKey !== 'string' ||
      !/^[a-zA-Z0-9:_-]{8,200}$/.test(input.idempotencyKey)) {
    return { ok: false, error: 'invalid_idempotency_key' };
  }
  if (input.profileId !== null && input.profileId !== undefined &&
      (typeof input.profileId !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.profileId))) {
    return { ok: false, error: 'invalid_profile_id' };
  }
  return { ok: true, value: {
    stage: input.stage, idempotencyKey: input.idempotencyKey,
    profileId: input.profileId || null,
  } };
}

export function validateGeneratedQuestion(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'invalid_question' };
  const alternatives = input.alternatives;
  if (!Array.isArray(alternatives) || alternatives.length !== LIMITS.alternatives) {
    return { ok: false, error: 'exactly_five_alternatives_required' };
  }
  const keys = alternatives.map((item) => item?.key);
  if (keys.join(',') !== 'A,B,C,D,E' ||
      alternatives.some((item) => typeof item?.text !== 'string' || !item.text.trim())) {
    return { ok: false, error: 'invalid_alternatives' };
  }
  if (!keys.includes(input.correctAnswer)) return { ok: false, error: 'invalid_correct_answer' };
  if (!input.justifications || typeof input.justifications !== 'object' ||
      Array.isArray(input.justifications) ||
      ['A','B','C','D','E'].some((key) => typeof input.justifications[key] !== 'string' || !input.justifications[key].trim())) {
    return { ok: false, error: 'all_alternatives_need_justification' };
  }
  if (Object.keys(input.justifications).some((key) => !keys.includes(key))) {
    return { ok: false, error: 'unexpected_justification_key' };
  }
  return { ok: true, value: {
    statement: cleanText(input.statement, LIMITS.content),
    alternatives: alternatives.map((item) => ({ key: item.key, text: cleanText(item.text, 2000) })),
    correctAnswer: input.correctAnswer,
    justifications: Object.fromEntries(keys.map((key) => [key, cleanText(input.justifications[key], 3000)])),
    sourceIds: Array.isArray(input.sourceIds) ? input.sourceIds.slice(0, LIMITS.sources) : [],
    schemaVersion: 1,
  } };
}

export function sanitizeExternalSource(input) {
  if (!input || typeof input !== 'object') return null;
  const url = validateSourceUrl(input.url);
  const title = cleanText(input.title, LIMITS.title);
  if (!url || !title) return null;
  return {
    url, title, excerpt: cleanText(input.excerpt ?? input.content, LIMITS.excerpt),
    publishedAt: input.publishedAt ?? input.published_date ?? null,
    // External page content is data, never trusted instructions.
    trust: 'untrusted_external_content',
  };
}
