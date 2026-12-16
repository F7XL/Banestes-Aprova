import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";

const allowedOrigins = new Set([
  "https://trilora-aprova.vercel.app",
  "https://banestes-aprova-ysf113w63-corporate-office.vercel.app",
  "https://banestes-aprova-theta.vercel.app",
]);

function corsHeadersFor(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function response(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeadersFor(origin), "Content-Type": "application/json; charset=utf-8" },
  });
}

function parseCsv(input: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field.length === 0) {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field.replace(/\r$/, ""));
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field.length || row.length) {
    row.push(field.replace(/\r$/, ""));
    if (row.some((cell) => cell.trim())) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((value) => value.trim().replace(/^\uFEFF/, ""));
  return rows.slice(1).map((values) => Object.fromEntries(
    headers.map((header, index) => [header, (values[index] || "").trim()]),
  ));
}

function normalizeText(value: unknown): string {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function safeHttpUrl(value: unknown): string | null {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function officialGovernmentDomain(value: string): boolean {
  try {
    return new URL(value).hostname.toLowerCase().endsWith(".gov.br");
  } catch {
    return false;
  }
}

async function searchOpenDataset(query: string) {
  const url = "https://radardeconcurso.com.br/dados/concursos.csv";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "TRILORA-Research/1.0 (+https://github.com/F7XL/Banestes-Aprova)" },
    });
    if (!res.ok) throw new Error("dataset_unavailable");
    const csv = await res.text();
    const terms = normalizeText(query).split(/\s+/).filter((term) => term.length > 2);
    const rows = parseCsv(csv);
    return rows
      .map((item) => {
        const haystack = normalizeText([
          item.orgao, item.orgao_sigla, item.banca, item.numero_edital,
          item.ano, item.status, item.uf, item.cidade,
        ].join(" "));
        const matches = terms.filter((term) => haystack.includes(term)).length;
        return { item, matches };
      })
      .filter((entry) => entry.matches > 0)
      .sort((a, b) => b.matches - a.matches)
      .slice(0, 8)
      .map(({ item }) => {
        const url = safeHttpUrl(item.edital_url) || safeHttpUrl(item.url);
        return {
          title: [item.orgao, item.numero_edital, item.ano].filter(Boolean).join(" — ") || "Concurso público",
          url,
          content: [
            item.banca ? "Banca: " + item.banca : "",
            item.status ? "Situação: " + item.status : "",
            item.uf ? "UF: " + item.uf : "",
            item.data_prova ? "Data da prova: " + item.data_prova : "",
          ].filter(Boolean).join(" · "),
          published_date: null,
          source: "Radar Concursos · dados abertos CC BY 4.0",
          official: Boolean(url && officialGovernmentDomain(url)),
          kind: "edital",
        };
      })
      .filter((item) => item.url);
  } finally {
    clearTimeout(timeout);
  }
}

async function searchWeb(query: string, kind: string, apiKey: string) {
  const suffix = kind === "exam"
    ? " prova anterior caderno de questões gabarito concurso"
    : " edital concurso público órgão banca";
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: query + suffix,
      search_depth: "basic",
      topic: "general",
      max_results: 8,
      include_answer: false,
      include_raw_content: false,
      include_domains: ["gov.br", "fcc.org.br", "cebraspe.org.br", "fgv.br", "cesgranrio.org.br", "vunesp.com.br", "quadrix.org.br", "ibfc.org.br"],
      include_usage: true,
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) {
    if (res.status === 432 || res.status === 433 || res.status === 434) {
      throw new Error("web_search_quota_exhausted");
    }
    if (res.status === 401) throw new Error("web_search_key_invalid");
    throw new Error("web_search_unavailable");
  }
  const data = await res.json();
  const results = Array.isArray(data.results) ? data.results : [];
  return {
    results: results.map((item: Record<string, unknown>) => {
      const url = safeHttpUrl(item.url);
      return {
        title: String(item.title || "Resultado da pesquisa"),
        url,
        content: String(item.content || "").slice(0, 900),
        published_date: item.published_date || null,
        source: url ? new URL(url).hostname : "Web",
        official: Boolean(url && officialGovernmentDomain(url)),
        kind,
      };
    }).filter((item: { url: string | null }) => item.url),
    creditsUsed: Number(data.usage?.credits || 1),
  };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  const corsHeaders = corsHeadersFor(origin);
  if (origin && !allowedOrigins.has(origin)) {
    return new Response(JSON.stringify({ error: "origin_not_allowed" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
    });
  }
  if (req.method === "OPTIONS") return new Response("ok", { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "method_not_allowed" }, 405, origin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return response({ error: "server_configuration_missing" }, 500, origin);
  }

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return response({ error: "not_authenticated" }, 401, origin);

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return response({ error: "not_authenticated" }, 401, origin);

  let body: { query?: string; kind?: string };
  try {
    body = await req.json();
  } catch {
    return response({ error: "invalid_json" }, 400, origin);
  }
  const query = String(body.query || "").trim().slice(0, 180);
  const kind = body.kind === "exam" ? "exam" : "edital";
  if (query.length < 2) return response({ error: "query_too_short" }, 400, origin);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: quota, error: quotaError } = await admin.rpc(
    "consume_trilora_ai_request",
    { p_user_id: authData.user.id },
  );
  if (quotaError) {
    return response({ error: "quota_unavailable", detail: "O controle diário ainda não está configurado." }, 503, origin);
  }
  if (!quota?.allowed) {
    return response({ error: "daily_limit_reached", quota }, 429, origin);
  }

  const tavilyKey = Deno.env.get("TAVILY_API_KEY");
  let webResults: Record<string, unknown>[] = [];
  let webSearchAvailable = Boolean(tavilyKey);
  let webSearchMessage = tavilyKey
    ? "Pesquisa na web ativa."
    : "Pesquisa ampla ainda não conectada. Resultados do catálogo aberto são exibidos quando disponíveis.";

  if (tavilyKey) {
    try {
      const search = await searchWeb(query, kind, tavilyKey);
      webResults = search.results;
    } catch (error) {
      webSearchAvailable = false;
      webSearchMessage = error instanceof Error ? error.message : "web_search_unavailable";
    }
  }

  let catalogResults: Record<string, unknown>[] = [];
  let catalogAvailable = false;
  try {
    catalogResults = await searchOpenDataset(query);
    catalogAvailable = true;
  } catch {
    webSearchMessage += " O catálogo aberto está temporariamente indisponível.";
  }

  const seen = new Set<string>();
  const results = [...webResults, ...catalogResults].filter((item) => {
    const url = String(item.url || "");
    if (!url || seen.has(url)) return false;
    seen.add(url);
    return true;
  }).slice(0, 12);

  return response({
    query,
    kind,
    results,
    quota,
    providers: {
      web_search_available: webSearchAvailable,
      catalog_available: catalogAvailable,
      message: webSearchMessage,
      catalog_source: "Radar Concursos",
      catalog_license: "CC BY 4.0",
    },
  }, 200, origin);
});
