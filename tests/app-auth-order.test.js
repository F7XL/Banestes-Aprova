import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('App initializes the auth hook before reading the session', () => {
  const source = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const appStart = source.indexOf('export default function App(){');
  const authInit = source.indexOf('}=useAuth(supabase,setError);', appStart);
  const firstSessionRead = source.indexOf('session?.user?.id', appStart);

  assert.notEqual(appStart, -1, 'App component must exist');
  assert.notEqual(authInit, -1, 'useAuth must be initialized inside App');
  assert.notEqual(firstSessionRead, -1, 'App must track the authenticated user');
  assert.ok(
    authInit < firstSessionRead,
    'useAuth must declare session before any session reference to avoid a temporal-dead-zone crash',
  );
});
