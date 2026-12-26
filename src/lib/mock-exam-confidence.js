export const MOCK_CONFIDENCE_LEVELS = Object.freeze(['certeza', 'duvida', 'chute']);

export const MOCK_CONFIDENCE_LABELS = Object.freeze({
  certeza: 'Certeza',
  duvida: 'Dúvida',
  chute: 'Chute',
});

export function isMockConfidence(value) {
  return MOCK_CONFIDENCE_LEVELS.includes(value);
}

export function normalizeMockConfidenceMap(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const next = {};
  for (const [key, level] of Object.entries(value)) {
    const index = Number(key);
    if (!Number.isInteger(index) || index < 0) continue;
    if (isMockConfidence(level)) next[index] = level;
  }
  return next;
}

export function normalizeMockReviewFlags(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const next = {};
  for (const [key, flag] of Object.entries(value)) {
    const index = Number(key);
    if (!Number.isInteger(index) || index < 0) continue;
    if (flag === true) next[index] = true;
  }
  return next;
}

export function getMockConfidenceLabel(level) {
  return MOCK_CONFIDENCE_LABELS[level] || null;
}

export function classifyMockConfidenceInsight({ answered, correct, confidence }) {
  if (!answered) return null;
  if (correct && confidence === 'chute') return 'lucky-guess';
  if (!correct && confidence === 'certeza') return 'confident-miss';
  return null;
}

export function getMockConfidenceInsightLabel(insight) {
  if (insight === 'lucky-guess') return 'Acertou no chute';
  if (insight === 'confident-miss') return 'Errou com certeza';
  return null;
}

export function summarizeMockConfidence({ questions = [], answers = {}, confidence = {}, reviewFlags = {} } = {}) {
  const rows = Array.isArray(questions) ? questions : [];
  const marks = normalizeMockConfidenceMap(confidence);
  const reviews = normalizeMockReviewFlags(reviewFlags);
  const summary = {
    total: rows.length,
    certeza: 0,
    duvida: 0,
    chute: 0,
    unmarked: 0,
    reviewLater: 0,
    luckyGuess: 0,
    confidentMiss: 0,
  };

  rows.forEach((question, index) => {
    const selected = answers?.[index];
    const answered = Number.isInteger(selected) && selected >= 0 && selected <= 4;
    const level = marks[index] || null;
    if (level) summary[level] += 1;
    else summary.unmarked += 1;
    if (reviews[index]) summary.reviewLater += 1;
    const insight = classifyMockConfidenceInsight({
      answered,
      correct: answered && selected === question?.correct,
      confidence: level,
    });
    if (insight === 'lucky-guess') summary.luckyGuess += 1;
    if (insight === 'confident-miss') summary.confidentMiss += 1;
  });

  return summary;
}

export function readMockDraftMarks(draft) {
  return {
    confidence: normalizeMockConfidenceMap(draft?.confidence),
    reviewFlags: normalizeMockReviewFlags(draft?.reviewFlags),
  };
}
