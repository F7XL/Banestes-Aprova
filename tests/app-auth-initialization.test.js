import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const appStart = appSource.indexOf('function App(){');
assert.notEqual(appStart, -1, 'App component must exist');
const appBody = appSource.slice(appStart);

test('App initializes setError state before passing it to useAuth', () => {
  const errorState = appBody.match(/\[[^\]]*\bsetError\b[^\]]*\]\s*=\s*useState\s*\(/);
  const authHook = appBody.match(/useAuth\s*\(\s*supabase\s*,\s*setError\s*\)/);

  assert.ok(errorState, 'setError must be declared by a useState hook in App');
  assert.ok(authHook, 'App must pass setError to useAuth');
  assert.ok(
    errorState.index < authHook.index,
    'setError must be initialized before useAuth reads it (avoids temporal-dead-zone ReferenceError)',
  );
});

test('captures offline performance attempts before asynchronous history loading can sync and clear the queue', () => {
  const snapshot = appBody.indexOf('const localAttemptsSnapshot=readStoredJson');
  const asyncLoad = appBody.indexOf('Promise.all([supabase.from(\'subjects\')');
  const applied = appBody.indexOf('mergePerformanceAttempts([...localAttemptsSnapshot,...pendingMockAttemptsSnapshot]');
  assert.ok(snapshot >= 0, 'local performance outbox must be captured');
  assert.ok(asyncLoad > snapshot, 'snapshot must happen before the asynchronous history queries');
  assert.ok(applied > asyncLoad, 'the captured snapshot must be merged after remote history loads');
});
