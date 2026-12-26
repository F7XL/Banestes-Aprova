import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'supabase/functions/set-username/index.ts'), 'utf8');

test('set-username requires a POST request with a bearer token and validates the JWT', () => {
  assert.match(source, /req\.method !== "POST"/);
  assert.match(source, /Authorization/);
  assert.match(source, /authorization\.replace\(\s*\/\^Bearer\\s\+\/i/);
  assert.match(source, /authClient\.auth\.getUser\(token\)/);
});

test('set-username enforces the shared 3–20 character username format', () => {
  assert.match(source, /\^\[a-z0-9\]\[a-z0-9\._-\]\{2,19\}\$/);
  assert.match(source, /INVALID_USERNAME/);
});

test('set-username only fills an empty profile username and handles uniqueness conflicts', () => {
  assert.match(source, /\.eq\("id", user\.id\)/);
  assert.match(source, /\.is\("username", null\)/);
  assert.match(source, /USERNAME_ALREADY_SET/);
  assert.match(source, /USERNAME_TAKEN/);
  assert.match(source, /23505/);
});

test('set-username synchronizes auth metadata and compensates if metadata update fails', () => {
  assert.match(source, /auth\.admin\.updateUserById/);
  assert.match(source, /user_metadata: \{ \.\.\.\(user\.user_metadata \?\? \{\}\), username \}/);
  assert.match(source, /\.eq\("username", username\)/);
});

test('set-username uses the shared exact-origin CORS policy and rejects disallowed browser origins', () => {
  assert.match(source, /from "\.\.\/\_shared\/edge-cors\.mjs"/);
  assert.match(source, /originIsRejected\(origin\)/);
  assert.match(source, /return respond\(\{ error: "origin_not_allowed" \}, 403, origin\)/);
  assert.match(source, /corsHeadersFor\(origin\)/);
  assert.doesNotMatch(source, /Access-Control-Allow-Origin": "\*"/);
  assert.match(source, /req\.method === "OPTIONS"[\s\S]*?status: 204/);
});
