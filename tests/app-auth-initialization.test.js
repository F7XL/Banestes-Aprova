import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const appStart = appSource.indexOf('function App(){');
assert.notEqual(appStart, -1, 'App component must exist');
const appBody = appSource.slice(appStart);

test('App initializes setError state before passing it to useAuth', () => {
  const errorState = appBody.match(/const\s*\[[^\]]*\bsetError\b[^\]]*\]\s*=\s*useState\s*\(/s);
  const authHook = appBody.match(/useAuth\s*\(\s*supabase\s*,\s*setError\s*\)/);

  assert.ok(errorState, 'setError must be declared by a useState hook in App');
  assert.ok(authHook, 'App must pass setError to useAuth');
  assert.ok(
    errorState.index < authHook.index,
    'setError must be initialized before useAuth reads it (avoids temporal-dead-zone ReferenceError)',
  );
});
