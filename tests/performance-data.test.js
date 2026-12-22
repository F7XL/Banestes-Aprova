import test from 'node:test';
import assert from 'node:assert/strict';
import { scopePerformanceAttempts, mergePerformanceAttempts } from '../src/lib/performance-data.js';

test('scopes attempts to the active user without mutating the source', () => {
  const source = [{ user_id: 'user-a', question_id: 'q1' }, { user_id: 'user-b', question_id: 'q2' }];
  const result = scopePerformanceAttempts(source, 'user-a');
  assert.deepEqual(result, [source[0]]);
  assert.equal(source.length, 2);
});

test('keeps all attempts when no user is supplied and handles invalid input', () => {
  const source = [{ user_id: 'user-a' }, { user_id: 'user-b' }];
  assert.deepEqual(scopePerformanceAttempts(source, null), source);
  assert.deepEqual(scopePerformanceAttempts(null, 'user-a'), []);
});

test('does not collapse local fallback question IDs reused by different topics', () => {
  const attempts = [
    { user_id: 'user-a', topic_id: 'topic-a', question_id: '0', attempted_at: '2026-12-22T10:00:00.000Z', selected_option: 'A', is_correct: true, source: 'local-practice' },
    { user_id: 'user-a', topic_id: 'topic-b', question_id: '0', attempted_at: '2026-12-22T10:00:00.000Z', selected_option: 'A', is_correct: false, source: 'local-practice' },
  ];
  assert.equal(scopePerformanceAttempts(attempts, 'user-a').length, 2);
  assert.equal(mergePerformanceAttempts(attempts, [], 'user-a').length, 2);
});

test('deduplicates a persisted UUID attempt against its offline copy without topic metadata', () => {
  const remote = { user_id: 'user-a', question_id: '11111111-1111-4111-8111-111111111111', attempted_at: '2026-12-22T10:00:00.000Z', selected_option: 'B', is_correct: true };
  const local = { ...remote, topic_id: 'topic-a', source: 'local-practice-offline' };
  assert.deepEqual(mergePerformanceAttempts([local], [remote], 'user-a'), [remote]);
});
