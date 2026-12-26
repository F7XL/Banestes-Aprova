const EXACT_ALLOWED_ORIGINS = new Set([
  "https://trilora-aprova.vercel.app",
  "https://banestes-aprova-theta.vercel.app",
  "https://trilora-corporate-office.vercel.app",
  "https://trilora-git-main-corporate-office.vercel.app",
]);

const LOCAL_DEV_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;
const TRILORA_GIT_PREVIEW =
  /^https:\/\/trilora-git-[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?-corporate-office\.vercel\.app$/;
const TRILORA_DEPLOY_PREVIEW =
  /^https:\/\/trilora-[a-z0-9]{9}-corporate-office\.vercel\.app$/;
const TRILORA_ENV_PREVIEW =
  /^https:\/\/trilora-env-[a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?-corporate-office\.vercel\.app$/;

export const CORS_ALLOW_HEADERS =
  "authorization, x-client-info, apikey, content-type, x-retry-count";

export function isAllowedOrigin(origin) {
  if (!origin || typeof origin !== "string") return false;

  let parsed;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }

  if (parsed.origin !== origin) return false;
  if (EXACT_ALLOWED_ORIGINS.has(origin)) return true;
  if (LOCAL_DEV_ORIGIN.test(origin)) return parsed.protocol === "http:";
  if (parsed.protocol !== "https:") return false;
  return (
    TRILORA_GIT_PREVIEW.test(origin) ||
    TRILORA_DEPLOY_PREVIEW.test(origin) ||
    TRILORA_ENV_PREVIEW.test(origin)
  );
}

export function corsHeadersFor(origin) {
  const headers = {
    "Access-Control-Allow-Headers": CORS_ALLOW_HEADERS,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  if (isAllowedOrigin(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

export function originIsRejected(origin) {
  return Boolean(origin) && !isAllowedOrigin(origin);
}
