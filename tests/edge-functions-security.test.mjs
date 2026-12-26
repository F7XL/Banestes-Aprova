import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  corsHeadersFor,
  isAllowedOrigin,
  originIsRejected,
} from '../supabase/functions/_shared/edge-cors.mjs';
import {
  INVALID_CREDENTIALS_ERROR,
  IP_LOGIN_LIMIT,
  LOGIN_RATE_WINDOW_MS,
  USERNAME_LOGIN_LIMIT,
  clientIpFromHeaders,
  createLoginRateLimiter,
  hashLoginIp,
} from '../supabase/functions/_shared/username-login-guard.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const usernameLoginSource = readFileSync(join(root, 'supabase/functions/username-login/index.ts'), 'utf8');
const researchSource = readFileSync(join(root, 'supabase/functions/trilora-research/index.ts'), 'utf8');
const rateLimitSql = readFileSync(
  join(root, 'supabase/migrations/20261226112912_username_login_rate_limit.sql'),
  'utf8',
);

const PRODUCTION_ORIGINS = [
  'https://trilora-aprova.vercel.app',
  'https://banestes-aprova-theta.vercel.app',
  'https://trilora-corporate-office.vercel.app',
  'https://trilora-git-main-corporate-office.vercel.app',
];

test('CORS allows current Trilora production and alias origins', () => {
  for (const origin of PRODUCTION_ORIGINS) {
    assert.equal(isAllowedOrigin(origin), true, origin);
    assert.equal(corsHeadersFor(origin)['Access-Control-Allow-Origin'], origin);
  }
});

test('CORS allows secure Trilora preview deployments and local development', () => {
  const allowed = [
    'https://trilora-git-feat-login-corporate-office.vercel.app',
    'https://trilora-git-cursor-edge-functions-security-cors-47fb-corporate-office.vercel.app',
    'https://trilora-abc123xyz-corporate-office.vercel.app',
    'https://trilora-env-staging-corporate-office.vercel.app',
    'http://localhost:5173',
    'http://127.0.0.1:4173',
  ];
  for (const origin of allowed) {
    assert.equal(isAllowedOrigin(origin), true, origin);
  }
});

test('CORS rejects the old preview, foreign Vercel apps, and unsafe origins', () => {
  const rejected = [
    'https://banestes-aprova-ysf113w63-corporate-office.vercel.app',
    'https://evil.vercel.app',
    'https://trilora-aprova.vercel.app.evil.com',
    'https://nottrilora-abc123xyz-corporate-office.vercel.app',
    'https://trilora-git-main-other-team.vercel.app',
    'http://trilora-aprova.vercel.app',
    'https://trilora-aprova.vercel.app/',
    'https://trilora-aprova.vercel.app/login',
    'null',
  ];
  for (const origin of rejected) {
    assert.equal(isAllowedOrigin(origin), false, origin);
    assert.equal(originIsRejected(origin), true, origin);
    assert.equal(corsHeadersFor(origin)['Access-Control-Allow-Origin'], undefined);
  }
  assert.equal(originIsRejected(null), false);
  assert.equal(corsHeadersFor(null)['Access-Control-Allow-Origin'], undefined);
});

test('username-login and trilora-research share the restricted CORS helper', () => {
  assert.match(usernameLoginSource, /from "\.\.\/_shared\/edge-cors\.mjs"/);
  assert.match(researchSource, /from "\.\.\/_shared\/edge-cors\.mjs"/);
  assert.doesNotMatch(usernameLoginSource, /Access-Control-Allow-Origin": "\*"/);
  assert.doesNotMatch(researchSource, /banestes-aprova-ysf113w63-corporate-office\.vercel\.app/);
  assert.match(usernameLoginSource, /originIsRejected\(origin\)/);
  assert.match(researchSource, /originIsRejected\(origin\)/);
});

function responseCallsWithStatus204(source) {
  return [...source.matchAll(/new Response\(([\s\S]*?)\)/g)]
    .map((match) => match[0])
    .filter((call) => /status:\s*204/.test(call));
}

test('OPTIONS preflight never pairs status 204 with a non-null body', () => {
  for (const [label, source] of [
    ['username-login', usernameLoginSource],
    ['trilora-research', researchSource],
  ]) {
    const calls = responseCallsWithStatus204(source);
    assert.ok(calls.length >= 1, `${label} should answer OPTIONS with status 204`);
    for (const call of calls) {
      assert.match(
        call,
        /^new Response\(\s*null\s*,/,
        `${label} must use a null body with status 204: ${call}`,
      );
    }
    assert.doesNotMatch(source, /new Response\(\s*["'`][^"'`]*["'`]\s*,\s*\{[^}]*status:\s*204/);
    assert.match(
      source,
      /new Response\(null, \{ status: 204, headers: corsHeadersFor\(origin\) \}\)/,
    );
  }
});

test('Node Fetch accepts a 204 preflight with a null body', async () => {
  const origin = 'https://trilora-aprova.vercel.app';
  const response = new Response(null, { status: 204, headers: corsHeadersFor(origin) });
  assert.equal(response.status, 204);
  assert.equal(response.body, null);
  assert.equal(await response.text(), '');
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  assert.throws(
    () => new Response('ok', { status: 204, headers: corsHeadersFor(origin) }),
    { name: 'TypeError' },
  );
});

test('rate limiter locks a username after five attempts in the window', async () => {
  let now = 1_000_000;
  const limiter = createLoginRateLimiter(() => now);
  const ipHash = await hashLoginIp('203.0.113.10', 'test-secret');

  for (let attempt = 1; attempt <= USERNAME_LOGIN_LIMIT; attempt += 1) {
    const result = limiter.consume('aluno.um', ipHash);
    assert.equal(result.allowed, true, `attempt ${attempt} should pass`);
  }

  const blocked = limiter.consume('aluno.um', ipHash);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.usernameAttempts, USERNAME_LOGIN_LIMIT);
});

test('rate limiter keeps usernames independent and still enforces the IP ceiling', async () => {
  const limiter = createLoginRateLimiter(() => 2_000_000);
  const sharedIp = await hashLoginIp('198.51.100.20', 'test-secret');
  const otherIp = await hashLoginIp('198.51.100.21', 'test-secret');

  for (let attempt = 0; attempt < USERNAME_LOGIN_LIMIT; attempt += 1) {
    assert.equal(limiter.consume('aluno.a', sharedIp).allowed, true);
  }
  assert.equal(limiter.consume('aluno.b', otherIp).allowed, true);

  for (let attempt = USERNAME_LOGIN_LIMIT; attempt < IP_LOGIN_LIMIT; attempt += 1) {
    const username = `user${String(attempt).padStart(2, '0')}`;
    assert.equal(limiter.consume(username, sharedIp).allowed, true, username);
  }
  assert.equal(limiter.consume('aluno.z', sharedIp).allowed, false);
});

test('rate limiter restores access after the window and after a successful login reset', async () => {
  let now = 3_000_000;
  const limiter = createLoginRateLimiter(() => now);
  const ipHash = await hashLoginIp('192.0.2.8', 'test-secret');

  for (let attempt = 0; attempt < USERNAME_LOGIN_LIMIT; attempt += 1) {
    limiter.consume('aluno.lock', ipHash);
  }
  assert.equal(limiter.consume('aluno.lock', ipHash).allowed, false);

  limiter.resetUsername('aluno.lock');
  assert.equal(limiter.consume('aluno.lock', ipHash).allowed, true);

  for (let attempt = 0; attempt < USERNAME_LOGIN_LIMIT; attempt += 1) {
    limiter.consume('aluno.lock', ipHash);
  }
  now += LOGIN_RATE_WINDOW_MS + 1;
  assert.equal(limiter.consume('aluno.lock', ipHash).allowed, true);
});

test('client IP extraction prefers platform headers and hashes stay stable', async () => {
  const headers = new Headers({
    'x-forwarded-for': '203.0.113.9, 10.0.0.1',
    'x-real-ip': '198.51.100.4',
    'cf-connecting-ip': '192.0.2.55',
  });
  assert.equal(clientIpFromHeaders(headers), '192.0.2.55');
  assert.equal(clientIpFromHeaders({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1' }), '203.0.113.9');
  assert.equal(clientIpFromHeaders({}), 'unknown');

  const first = await hashLoginIp('192.0.2.55', 'test-secret');
  const second = await hashLoginIp('192.0.2.55', 'test-secret');
  const other = await hashLoginIp('192.0.2.56', 'test-secret');
  assert.equal(first, second);
  assert.notEqual(first, other);
  assert.match(first, /^[a-f0-9]{64}$/);
});

test('username-login consumes the atomic rate-limit RPC before looking up the account', () => {
  const consumeAt = usernameLoginSource.indexOf('consume_username_login_attempt');
  const lookupAt = usernameLoginSource.indexOf('.from("profiles")');
  const resetAt = usernameLoginSource.indexOf('reset_username_login_attempts');
  assert.ok(consumeAt > 0);
  assert.ok(lookupAt > consumeAt);
  assert.ok(resetAt > lookupAt);
  assert.match(usernameLoginSource, /INVALID_CREDENTIALS_ERROR/);
  assert.equal(
    [...usernameLoginSource.matchAll(/Credenciais inválidas\./g)].length,
    0,
  );
  assert.equal(INVALID_CREDENTIALS_ERROR, 'Credenciais inválidas.');
  assert.match(usernameLoginSource, /return jsonResponse\(\{ error: INVALID_CREDENTIALS_ERROR \}, 401, origin\);/);
  assert.match(usernameLoginSource, /return jsonResponse\(\{ error: INVALID_CREDENTIALS_ERROR \}, 429, origin\);/);
  assert.doesNotMatch(usernameLoginSource, /usuário não encontrado|user not found|username inexistente/i);
});

test('rate-limit migration keeps counters private and executable only by service_role', () => {
  assert.match(rateLimitSql, /enable row level security/);
  assert.match(rateLimitSql, /revoke all on table public\.username_login_rate_limits from public, anon, authenticated/);
  assert.match(rateLimitSql, /security definer/);
  assert.match(rateLimitSql, /v_username_limit integer := 5/);
  assert.match(rateLimitSql, /v_ip_limit integer := 25/);
  assert.match(rateLimitSql, /interval '15 minutes'/);
  assert.match(rateLimitSql, /for update/);
  assert.match(
    rateLimitSql,
    /grant execute on function public\.consume_username_login_attempt\(text, text\) to service_role/,
  );
  assert.match(
    rateLimitSql,
    /revoke all on function public\.consume_username_login_attempt\(text, text\) from public, anon, authenticated/,
  );
  assert.match(
    rateLimitSql,
    /grant execute on function public\.reset_username_login_attempts\(text\) to service_role/,
  );
  assert.doesNotMatch(rateLimitSql, /grant execute on function public\.consume_username_login_attempt.*authenticated/);
});
