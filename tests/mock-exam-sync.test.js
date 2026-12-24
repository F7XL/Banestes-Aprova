import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createMockExamSyncRecord,
  mockExamOutboxKey,
  readMockExamOutbox,
  writeMockExamOutbox,
  syncMockExamRecord,
} from '../src/lib/mock-exam-sync.js';

const userId = '00000000-0000-4000-8000-000000000099';
const questionId = '00000000-0000-4000-8000-000000000001';
const result = {
  id: '00000000-0000-4000-8000-000000000077',
  date: '2026-12-14T10:00:00.000Z',
  correct: 1,
  total: 1,
  weighted: 10,
  earnedWeight: 1,
  maxWeight: 1,
  durationSeconds: 60,
  subjectBreakdown: [],
  questionTimings: [{ index: 0, questionId, seconds: 18, subjectName: 'Português', topicTitle: 'Crase', answered: true }],
  averageSecondsPerQuestion: 18,
  timedQuestionCount: 1,
};
const attempts = [{
  user_id: userId,
  question_id: questionId,
  selected_option: 'A',
  is_correct: true,
  time_spent_seconds: 18,
  attempted_at: result.date,
}];

function makeRecord() {
  return createMockExamSyncRecord({
    result,
    userId,
    startedAt: '2026-12-14T09:59:00.000Z',
    endedAt: result.date,
    durationSeconds: 60,
    attempts,
  });
}

function fakeSupabase({ failAttemptInsert = false } = {}) {
  const state = { sessions: [], attempts: [], calls: [], failAttemptInsert };
  const rowsFor = (table) => table === 'study_sessions' ? state.sessions : state.attempts;
  return {
    state,
    from(table) {
      const filters = {};
      let inserted = null;
      const builder = {
        select(columns) { state.calls.push({ table, operation: 'select-columns', columns }); return this; },
        eq(key, value) { filters[key] = value; return this; },
        contains(key, value) { filters[key] = { __contains: value }; state.calls.push({ table, operation: 'contains', key, value }); return this; },
        in(key, value) { filters[key] = value; return this; },
        insert(value) { inserted = value; return this; },
        maybeSingle() {
          const row = rowsFor(table).find((item) => Object.entries(filters).every(([key, value]) => {
            if (value?.__contains) {
              const actual = typeof item[key] === 'string' ? JSON.parse(item[key]) : item[key];
              return Object.entries(value.__contains).every(([nestedKey, nestedValue]) => actual?.[nestedKey] === nestedValue);
            }
            return item[key] === value;
          }));
          state.calls.push({ table, operation: 'maybeSingle' });
          return Promise.resolve({ data: row || null, error: null });
        },
        single() {
          state.calls.push({ table, operation: 'insert' });
          if (table !== 'study_sessions') return Promise.resolve({ data: null, error: new Error('Unexpected single insert') });
          const row = { id: 'session-1', ...inserted };
          state.sessions.push(row);
          return Promise.resolve({ data: row, error: null });
        },
        then(resolve, reject) {
          state.calls.push({ table, operation: inserted ? 'insert' : 'select' });
          if (inserted) {
            if (table === 'question_attempts' && state.failAttemptInsert) {
              state.failAttemptInsert = false;
              return Promise.resolve({ data: null, error: new Error('temporary insert failure') }).then(resolve, reject);
            }
            rowsFor(table).push(...(Array.isArray(inserted) ? inserted : [inserted]));
            return Promise.resolve({ data: null, error: null }).then(resolve, reject);
          }
          const rows = rowsFor(table).filter((item) => Object.entries(filters).every(([key, value]) => {
            if (value?.__contains) {
              const actual = typeof item[key] === 'string' ? JSON.parse(item[key]) : item[key];
              return Object.entries(value.__contains).every(([nestedKey, nestedValue]) => actual?.[nestedKey] === nestedValue);
            }
            return Array.isArray(value) ? value.includes(item[key]) : item[key] === value;
          }));
          return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
        },
      };
      return builder;
    },
  };
}

test('outbox is isolated by user and survives storage round trips', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const record = makeRecord();
  assert.equal(writeMockExamOutbox(storage, userId, [record]), true);
  assert.equal(mockExamOutboxKey(userId), `banestes-mock-sync-outbox-${userId}`);
  assert.deepEqual(readMockExamOutbox(storage, userId), [record]);
  assert.deepEqual(readMockExamOutbox(storage, 'another-user'), []);
});

test('idempotency query uses only columns present in question_attempts', async () => {
  const supabase = fakeSupabase();
  await syncMockExamRecord({ supabase, record: makeRecord() });
  const query = supabase.state.calls.find((call) => call.table === 'question_attempts' && call.operation === 'select-columns');
  assert.ok(query);
  assert.match(query.columns, /question_id/);
  assert.match(query.columns, /attempted_at/);
  assert.match(query.columns, /selected_option/);
  assert.match(query.columns, /is_correct/);
  assert.match(query.columns, /time_spent_seconds/);
  assert.doesNotMatch(query.columns, /topic_id/);
});

test('sync creates one session and persists its id before inserting attempts', async () => {
  const supabase = fakeSupabase();
  let savedRecord = null;
  const synced = await syncMockExamRecord({
    supabase,
    record: makeRecord(),
    onSessionPersisted: async (record) => { savedRecord = record; },
  });
  assert.equal(supabase.state.sessions.length, 1);
  assert.equal(supabase.state.attempts.length, 1);
  assert.equal(savedRecord.sessionId, 'session-1');
  assert.equal(synced.sessionRow.id, 'session-1');
});

test('retry after an attempt failure reuses the session and does not duplicate attempts', async () => {
  const supabase = fakeSupabase({ failAttemptInsert: true });
  let queued = makeRecord();
  await assert.rejects(
    syncMockExamRecord({
      supabase,
      record: queued,
      onSessionPersisted: async (record) => { queued = record; },
    }),
    /temporary insert failure/,
  );
  assert.equal(queued.sessionId, 'session-1');
  assert.equal(supabase.state.sessions.length, 1);

  await syncMockExamRecord({
    supabase,
    record: queued,
    onSessionPersisted: async (record) => { queued = record; },
  });
  assert.equal(supabase.state.sessions.length, 1);
  assert.equal(supabase.state.attempts.length, 1);
});

test('retry discovers an already-created session by compact clientExamId after a lost response', async () => {
  const supabase = fakeSupabase();
  const first = makeRecord();
  const notes = JSON.stringify(first.notes);
  supabase.state.sessions.push({
    id: 'session-existing',
    ...first.session,
    notes,
  });
  supabase.state.attempts.push(...first.attempts);

  const synced = await syncMockExamRecord({ supabase, record: first });
  assert.equal(synced.sessionRow.id, 'session-existing');
  assert.equal(supabase.state.sessions.length, 1);
  assert.equal(supabase.state.attempts.length, 1);
  assert.equal(supabase.state.calls.filter((call) => call.operation === 'insert').length, 0);
  const identityLookup = supabase.state.calls.find((call) => call.operation === 'contains');
  assert.deepEqual(identityLookup.value, { clientExamId: first.id });
  assert.equal(JSON.stringify(identityLookup.value).length < 100, true);
});

test('rejects an existing attempt with a conflicting payload instead of silently deduplicating it', async () => {
  const supabase = fakeSupabase();
  const record = makeRecord();
  supabase.state.attempts.push({ ...record.attempts[0], selected_option: 'B' });
  await assert.rejects(syncMockExamRecord({ supabase, record }), /dados diferentes/);
  assert.equal(supabase.state.sessions.length, 1);
  assert.equal(supabase.state.attempts.length, 1);
});

test('rejects an unavailable local storage target instead of claiming the queue was saved', () => {
  assert.equal(writeMockExamOutbox(null, userId, [makeRecord()]), false);
});

test('rejects tampered outbox attempts that belong to another user', async () => {
  const record = makeRecord();
  record.attempts[0] = { ...record.attempts[0], user_id: '00000000-0000-4000-8000-000000000098' };
  await assert.rejects(syncMockExamRecord({ supabase: fakeSupabase(), record }), /registro do simulado inválido/);
});

test('persists question timings in session notes and validates them during idempotent retries', async () => {
  const record = makeRecord();
  const supabase = fakeSupabase();
  await syncMockExamRecord({ supabase, record });
  const notes = JSON.parse(supabase.state.sessions[0].notes);
  assert.equal(notes.questionTimings[0].seconds, 18);
  assert.equal(notes.averageSecondsPerQuestion, 18);
  assert.equal(supabase.state.attempts[0].time_spent_seconds, 18);
  await syncMockExamRecord({ supabase, record });
  assert.equal(supabase.state.attempts.length, 1);
});

test('detects conflicting duplicate persisted rows instead of silently choosing one', async () => {
  const supabase = fakeSupabase();
  const record = makeRecord();
  supabase.state.attempts.push(
    { ...record.attempts[0] },
    { ...record.attempts[0], selected_option: 'B', is_correct: false },
  );
  await assert.rejects(
    syncMockExamRecord({ supabase, record }),
    /dados diferentes/,
  );
  assert.equal(supabase.state.attempts.length, 2);
});

test('retains the complete result breakdown and timing metadata in the session record', async () => {
  const record = makeRecord();
  record.result.topicBreakdown = [{ subject: 'Português', topic: 'Crase', total: 1, answered: 1, correct: 1, incorrect: 0, unanswered: 0, accuracy: 100 }];
  record.notes.topicBreakdown = record.result.topicBreakdown;
  const supabase = fakeSupabase();
  const synced = await syncMockExamRecord({ supabase, record });
  const notes = JSON.parse(synced.sessionRow.notes);
  assert.deepEqual(notes.topicBreakdown, record.result.topicBreakdown);
  assert.deepEqual(notes.questionTimings, record.result.questionTimings);
  assert.equal(notes.averageSecondsPerQuestion, 18);
  assert.equal(notes.timedQuestionCount, 1);
});
