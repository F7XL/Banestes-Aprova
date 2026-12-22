import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readStoredJson,
  writeStoredJson,
  calculateWeightedScore,
  buildMockErrorEntries,
  isValidMockDraft,
  getMockDraftCurrentIndex,
} from '../src/lib/study-utils.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}

test('reads valid JSON and returns fallback for missing or malformed values', () => {
  const storage = memoryStorage({ ok: '{"value":3}', broken: '{' });
  assert.deepEqual(readStoredJson(storage, 'ok', {}), { value: 3 });
  assert.deepEqual(readStoredJson(storage, 'missing', []), []);
  assert.deepEqual(readStoredJson(storage, 'broken', null), null);
});

test('writes JSON safely and reports storage failures', () => {
  const storage = memoryStorage();
  assert.equal(writeStoredJson(storage, 'progress', { topic: true }), true);
  assert.deepEqual(readStoredJson(storage, 'progress', {}), { topic: true });
  assert.equal(writeStoredJson({ setItem() { throw new Error('quota'); } }, 'x', {}), false);
});

test('calculates general and specific weights correctly', () => {
  const questions = [
    { correct: 1, weight: 1 },
    { correct: 0, weight: 2 },
    { correct: 2, weight: 2 },
  ];
  const result = calculateWeightedScore(questions, { 0: 1, 1: 1, 2: 2 });
  assert.deepEqual(result, {
    correct: 2,
    total: 3,
    earnedWeight: 3,
    maxWeight: 5,
    score: 6,
  });
});

test('returns zero for an empty or zero-weight exam', () => {
  assert.equal(calculateWeightedScore([], {}).score, 0);
  assert.equal(calculateWeightedScore([{ correct: 0, weight: 0 }], { 0: 0 }).score, 0);
});

test('builds error entries only for answered questions marked incorrect', () => {
  const questions = [
    { text: 'Q1', options: ['a', 'b'], correct: 1, explanation: 'why', topicTitle: 'T', subjectName: 'S' },
    { text: 'Q2', options: ['c', 'd'], correct: 0, explanation: 'because', topicTitle: 'T2', subjectName: 'S2' },
  ];
  const errors = buildMockErrorEntries(questions, { 0: 1 }, '2026-12-13T00:00:00.000Z');
  assert.equal(errors.length, 0);
  const answeredWrong = buildMockErrorEntries(questions, { 0: 0 }, '2026-12-13T00:00:00.000Z');
  assert.equal(answeredWrong.length, 1);
  assert.equal(answeredWrong[0].question, 'Q1');
  assert.equal(answeredWrong[0].correctAnswer, 'b');
  assert.equal(answeredWrong[0].chosenAnswer, 'a');
});

test('accepts a 70-question draft and normalizes its restored position', () => {
  const questions = Array(70).fill({});
  assert.equal(isValidMockDraft({ questions, answers: {}, currentIndex: 34 }), true);
  assert.equal(getMockDraftCurrentIndex({ questions, currentIndex: 34 }), 34);
  assert.equal(getMockDraftCurrentIndex({ questions, currentIndex: -1 }), 0);
  assert.equal(getMockDraftCurrentIndex({ questions, currentIndex: 70 }), 0);
  assert.equal(getMockDraftCurrentIndex({ questions }), 0);
  assert.equal(isValidMockDraft({ questions: [], answers: {} }), false);
  assert.equal(isValidMockDraft({ questions, answers: [] }), false);
});

test('queues valid offline practice and review attempts belonging to the active user', async () => {
  const { getPendingTopicAttemptRows } = await import('../src/lib/study-utils.js');
  const valid = { source: 'local-practice-offline', user_id: 'user-a', question_id: '123e4567-e89b-42d3-a456-426614174000', attempted_at: '2026-12-14T12:00:00.000Z' };
  const review = { ...valid, source: 'review-offline', question_id: '123e4567-e89b-42d3-a456-426614174001' };
  assert.deepEqual(getPendingTopicAttemptRows([valid, review, { ...valid, user_id: 'user-b' }, { ...valid, source: 'local-practice' }, { ...valid, question_id: 'not-a-uuid' }, { ...valid, attempted_at: 'invalid' }], 'user-a'), [valid, review]);
});

test('builds offline sync payloads without local-only topic metadata', async () => {
  const { buildTopicAttemptInsertRows } = await import('../src/lib/study-utils.js');
  const row = {
    user_id: 'user-a', topic_id: 'topic-a', question_id: '123e4567-e89b-42d3-a456-426614174000',
    selected_option: 'C', is_correct: true, attempted_at: '2026-12-14T12:00:00.000Z', source: 'review-offline',
  };
  assert.deepEqual(buildTopicAttemptInsertRows([row, { ...row, user_id: 'user-b' }], 'user-a'), [{
    user_id: 'user-a', question_id: row.question_id, selected_option: 'C', is_correct: true, attempted_at: row.attempted_at,
  }]);
  assert.equal(Object.hasOwn(buildTopicAttemptInsertRows([row], 'user-a')[0], 'topic_id'), false);
});

test('groups offline question attempts by timestamp for safe idempotent retries', async () => {
  const { groupTopicAttemptRowsByTimestamp, getTopicAttemptKey } = await import('../src/lib/study-utils.js');
  const a = { question_id: 'q1', attempted_at: '2026-12-14T12:00:00.000Z' };
  const b = { question_id: 'q2', attempted_at: '2026-12-14T12:00:00.000Z' };
  const c = { question_id: 'q3', attempted_at: '2026-12-14T12:05:00.000Z' };
  const groups = groupTopicAttemptRowsByTimestamp([a, b, c]);
  assert.equal(groups.size, 2);
  assert.deepEqual(groups.get(a.attempted_at), [a, b]);
  assert.equal(getTopicAttemptKey(a), 'q1|2026-12-14T12:00:00.000Z|');
  assert.notEqual(getTopicAttemptKey({ ...a, selected_option: 'A' }), getTopicAttemptKey({ ...a, selected_option: 'B' }));
});

test('reconciles offline attempts and rejects conflicting persisted answers', async () => {
  const { reconcileTopicAttemptRows, getTopicAttemptKey } = await import('../src/lib/study-utils.js');
  const pending = [
    { question_id: 'q1', attempted_at: '2026-12-14T12:00:00.000Z', selected_option: 'A', is_correct: true },
    { question_id: 'q2', attempted_at: '2026-12-14T12:00:00.000Z', selected_option: 'B', is_correct: false },
  ];
  const result = reconcileTopicAttemptRows(pending, [
    { ...pending[0] },
  ]);
  assert.deepEqual(result.missingRows, [pending[1]]);
  assert.deepEqual([...result.syncedKeys], [getTopicAttemptKey(pending[0])]);
  assert.throws(
    () => reconcileTopicAttemptRows([pending[0]], [{ ...pending[0], selected_option: 'C', is_correct: false }]),
    /dados diferentes/,
  );
  assert.throws(
    () => reconcileTopicAttemptRows([pending[0]], [{ ...pending[0], is_correct: false }]),
    /dados diferentes/,
  );
});

test('removes newly inserted offline attempts after successful reconciliation', async () => {
  const { reconcileTopicAttemptRows, getTopicAttemptKey, removeSyncedTopicAttemptRows } = await import('../src/lib/study-utils.js');
  const pending = [
    { source: 'local-practice-offline', question_id: 'q1', attempted_at: '2026-12-14T12:00:00.000Z', selected_option: 'A', is_correct: true },
    { source: 'review-offline', question_id: 'q2', attempted_at: '2026-12-14T12:00:00.000Z', selected_option: 'C', is_correct: false },
  ];
  const reconciliation = reconcileTopicAttemptRows(pending, []);
  assert.deepEqual(reconciliation.missingRows, pending);
  const syncedKeys = new Set(reconciliation.syncedKeys);
  // The caller adds these keys only after the database insert succeeds.
  reconciliation.missingRows.forEach((row) => syncedKeys.add(getTopicAttemptKey(row)));
  assert.deepEqual(removeSyncedTopicAttemptRows(pending, syncedKeys), []);
});

test('removes only synchronized offline rows and preserves pending and local-only history', async () => {
  const { removeSyncedTopicAttemptRows, getTopicAttemptKey } = await import('../src/lib/study-utils.js');
  const synced = { source: 'local-practice-offline', question_id: 'q1', attempted_at: '2026-12-14T12:00:00.000Z' };
  const pendingReview = { source: 'review-offline', question_id: 'q2', attempted_at: '2026-12-14T12:00:00.000Z' };
  const syncedReview = { source: 'review-offline', question_id: 'q3', attempted_at: '2026-12-14T12:00:00.000Z' };
  const localOnly = { source: 'local-practice', question_id: 'local-q', attempted_at: '2026-12-14T12:00:00.000Z' };
  const keys = new Set([getTopicAttemptKey(synced), getTopicAttemptKey(syncedReview)]);
  assert.deepEqual(removeSyncedTopicAttemptRows([synced, pendingReview, syncedReview, localOnly], keys), [pendingReview, localOnly]);
});


test('preserves rapid consecutive topic toggles when each action uses the latest state', async () => {
  const { toggleProgressState } = await import('../src/lib/study-utils.js');
  let state = {};
  state = toggleProgressState(state, 'topic-a');
  state = toggleProgressState(state, 'topic-b');
  state = toggleProgressState(state, 'topic-a');
  assert.deepEqual(state, { 'topic-a': false, 'topic-b': true });
});
