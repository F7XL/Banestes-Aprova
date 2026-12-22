import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchAllPublishedQuestions,
  fetchAllPublishedQuestionExplanations,
} from '../src/lib/question-bank-query.js';

function createSupabaseStub(pages, expectedColumns) {
  const requestedRanges = [];
  return {
    requestedRanges,
    from(table) {
      assert.equal(table, 'questions');
      return {
        select(columns) {
          assert.equal(columns, expectedColumns);
          return this;
        },
        eq(column, value) {
          assert.equal(column, 'is_published');
          assert.equal(value, true);
          return this;
        },
        order(column, options) {
          assert.equal(column, 'id');
          assert.equal(options.ascending, true);
          return this;
        },
        range(from, to) {
          requestedRanges.push([from, to]);
          return Promise.resolve(pages[from] || { data: [], error: null });
        },
      };
    },
  };
}

test('loads every published question across pages beyond the 1,000-row API limit', async () => {
  const first = Array.from({ length: 2 }, (_, index) => ({ id: `q-${index + 1}` }));
  const second = Array.from({ length: 2 }, (_, index) => ({ id: `q-${index + 3}` }));
  const third = [{ id: 'q-5' }];
  const client = createSupabaseStub({
    0: { data: first, error: null },
    2: { data: second, error: null },
    4: { data: third, error: null },
  }, 'id,topic_id,prompt,options,correct_option,explanation,source_reference,difficulty');

  const result = await fetchAllPublishedQuestions(client, { pageSize: 2 });

  assert.equal(result.error, null);
  assert.deepEqual(result.data.map(row => row.id), ['q-1', 'q-2', 'q-3', 'q-4', 'q-5']);
  assert.deepEqual(client.requestedRanges, [[0, 1], [2, 3], [4, 5]]);
});

test('loads every published option explanation across pages', async () => {
  const client = createSupabaseStub({
    0: { data: [{ id: 'q-1', option_explanations: {} }, { id: 'q-2', option_explanations: {} }], error: null },
    2: { data: [{ id: 'q-3', option_explanations: {} }], error: null },
  }, 'id,option_explanations');

  const result = await fetchAllPublishedQuestionExplanations(client, { pageSize: 2 });

  assert.equal(result.error, null);
  assert.deepEqual(result.data.map(row => row.id), ['q-1', 'q-2', 'q-3']);
  assert.deepEqual(client.requestedRanges, [[0, 1], [2, 3]]);
});

test('returns an error instead of treating a partial question bank as complete', async () => {
  const client = createSupabaseStub({
    0: { data: null, error: new Error('query failed') },
  }, 'id,topic_id,prompt,options,correct_option,explanation,source_reference,difficulty');

  const result = await fetchAllPublishedQuestions(client, { pageSize: 2 });

  assert.equal(result.data, null);
  assert.equal(result.error.message, 'query failed');
});
