import test from 'node:test';
import assert from 'node:assert/strict';
import { scopePerformanceAttempts } from '../src/lib/performance-data.js';

test('scopes attempts to the active user without mutating the source', () => {
  const source = [
    { user_id: 'user-a', question_id: 'q1' },
    { user_id: 'user-b', question_id: 'q2' },
  ];
  const result = scopePerformanceAttempts(source, 'user-a');
  assert.deepEqual(result, [source[0]]);
  assert.equal(source.length, 2);
});

test('keeps all attempts when no user is supplied and handles invalid input', () => {
  const source = [{ user_id: 'user-a' }, { user_id: 'user-b' }];
  assert.deepEqual(scopePerformanceAttempts(source, null), source);
  assert.deepEqual(scopePerformanceAttempts(null, 'user-a'), []);
});
