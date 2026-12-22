import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchAllStudySessions, upsertStudySession } from '../src/lib/study-session-query.js';

function createSupabaseStub(pages) {
  const requestedRanges = [];
  return {
    requestedRanges,
    from(table) {
      assert.equal(table, 'study_sessions');
      return {
        select(columns) {
          assert.match(columns, /duration_seconds/);
          return this;
        },
        eq(column, value) {
          assert.equal(column, 'user_id');
          assert.equal(value, 'user-1');
          return this;
        },
        order(column, options) {
          assert.equal(column, 'started_at');
          assert.equal(options.ascending, false);
          return this;
        },
        range(from, to) {
          requestedRanges.push([from, to]);
          return Promise.resolve({ data: pages[from] || [], error: null });
        },
      };
    },
  };
}

test('loads every study-session page instead of truncating history at the first page', async () => {
  const firstPage = Array.from({ length: 2 }, (_, index) => ({ id: `session-${index + 1}` }));
  const secondPage = [{ id: 'session-3' }];
  const client = createSupabaseStub({ 0: firstPage, 2: secondPage });

  const result = await fetchAllStudySessions(client, 'user-1', { pageSize: 2 });

  assert.equal(result.error, null);
  assert.deepEqual(result.data.map(row => row.id), ['session-1', 'session-2', 'session-3']);
  assert.deepEqual(client.requestedRanges, [[0, 1], [2, 3]]);
});

test('returns query errors without presenting a partial history as complete', async () => {
  const client = {
    from() {
      return {
        select() { return this; },
        eq() { return this; },
        order() { return this; },
        range() { return Promise.resolve({ data: null, error: new Error('query failed') }); },
      };
    },
  };

  const result = await fetchAllStudySessions(client, 'user-1');
  assert.equal(result.data, null);
  assert.equal(result.error.message, 'query failed');
});


test('upserts a newly synced session without truncating an existing long history', () => {
  const previous = Array.from({ length: 250 }, (_, index) => ({ id: `session-${index}` }));
  const next = upsertStudySession(previous, { id: 'new-session' });
  assert.equal(next.length, 251);
  assert.equal(next[0].id, 'new-session');
  assert.equal(upsertStudySession(next, { id: 'session-100', updated: true }).length, 251);
  assert.equal(upsertStudySession(next, { id: 'session-100', updated: true })[101].updated, true);
});
