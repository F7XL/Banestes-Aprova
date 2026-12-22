import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchAllQuestionAttempts } from '../src/lib/question-attempt-query.js';

function createSupabaseStub(pages) {
  const requestedRanges = [];
  return {
    requestedRanges,
    from(table) {
      assert.equal(table, 'question_attempts');
      return {
        select(columns) { assert.match(columns, /time_spent_seconds/); return this; },
        eq(column, value) { assert.equal(column, 'user_id'); assert.equal(value, 'user-1'); return this; },
        order(column, options) { assert.equal(column, 'attempted_at'); assert.equal(options.ascending, false); return this; },
        range(from, to) { requestedRanges.push([from, to]); return Promise.resolve({ data: pages[from] || [], error: null }); },
      };
    },
  };
}

test('loads all question-attempt pages in descending timestamp order', async () => {
  const client = createSupabaseStub({ 0: [{ question_id: 'q1' }, { question_id: 'q2' }], 2: [{ question_id: 'q3' }] });
  const result = await fetchAllQuestionAttempts(client, 'user-1', { pageSize: 2 });
  assert.equal(result.error, null);
  assert.deepEqual(result.data.map(row => row.question_id), ['q1', 'q2', 'q3']);
  assert.deepEqual(client.requestedRanges, [[0, 1], [2, 3]]);
});

test('returns query errors rather than a partial attempt history', async () => {
  const client = { from() { return { select() { return this; }, eq() { return this; }, order() { return this; }, range() { return Promise.resolve({ data: null, error: new Error('query failed') }); } }; } };
  const result = await fetchAllQuestionAttempts(client, 'user-1');
  assert.equal(result.data, null);
  assert.equal(result.error.message, 'query failed');
});
