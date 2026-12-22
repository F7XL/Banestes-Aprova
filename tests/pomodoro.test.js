import test from 'node:test';
import assert from 'node:assert/strict';
import { createPomodoroState, normalizePomodoroState, getPomodoroRemainingMs, formatPomodoroTime, getDailyFocusMinutes, POMODORO_DURATIONS } from '../src/lib/pomodoro.js';

test('starts with a 25-minute focus block in milliseconds', () => {
  const state = createPomodoroState();
  assert.equal(state.remainingMs, 1_500_000);
  assert.equal(state.version, 2);
});

test('rejects stale, malformed, negative and out-of-range persisted states', () => {
  assert.equal(normalizePomodoroState({ phase: 'focus', remainingMs: 0.2 }).remainingMs, 1_500_000);
  assert.equal(normalizePomodoroState({ version: 2, phase: 'focus', remainingMs: -1 }).remainingMs, 1_500_000);
  assert.equal(normalizePomodoroState({ version: 2, phase: 'focus', remainingMs: POMODORO_DURATIONS.focus + 1 }).remainingMs, 1_500_000);
});

test('derives remaining time from the absolute end timestamp after reload', () => {
  const state = normalizePomodoroState({ version: 2, phase: 'focus', remainingMs: 1_500_000, running: true, endsAt: 50_000, cycles: 0 }, 20_000);
  assert.equal(getPomodoroRemainingMs(state, 30_000), 20_000);
});

test('formats sub-minute time without decimal-minute drift', () => {
  assert.equal(formatPomodoroTime(12_000), '00:12');
  assert.equal(formatPomodoroTime(0), '00:00');
  assert.equal(formatPomodoroTime(60_000), '01:00');
});

test('counts synced and unsynced focus sessions for the current day only', () => {
  const now = new Date('2026-12-14T15:00:00.000Z').getTime();
  const sessions = [{ session_type: 'pomodoro_focus', started_at: '2026-12-14T10:00:00.000Z', duration_seconds: 1500 }, { session_type: 'simulated_exam', started_at: '2026-12-14T11:00:00.000Z', duration_seconds: 5000 }, { session_type: 'pomodoro_focus', started_at: '2026-12-13T10:00:00.000Z', duration_seconds: 1500 }];
  const local = [{ date: '2026-12-14T12:00:00.000Z', minutes: 25, synced: false }, { date: '2026-12-14T12:30:00.000Z', minutes: 25, synced: true }];
  assert.equal(getDailyFocusMinutes(sessions, local, now), 50);
});


test('counts focus sessions by local calendar day across UTC midnight', () => {
  const previousTz = process.env.TZ;
  process.env.TZ = 'Asia/Tokyo';
  try {
    const now = Date.parse('2026-12-14T00:30:00+09:00');
    const sessions = [{
      session_type: 'pomodoro_focus',
      started_at: '2026-12-13T15:05:00.000Z',
      duration_seconds: 1500,
    }];
    const local = [{
      date: '2026-12-13T15:10:00.000Z',
      minutes: 25,
      synced: false,
    }];
    assert.equal(getDailyFocusMinutes(sessions, local, now), 50);
  } finally {
    if (previousTz === undefined) delete process.env.TZ;
    else process.env.TZ = previousTz;
  }
});

test('recognizes Pomodoro cloud sessions using the existing study session type', async () => {
  const { isPomodoroSession } = await import('../src/lib/pomodoro.js');
  assert.equal(isPomodoroSession({ session_type: 'study', notes: JSON.stringify({ source: 'pomodoro' }) }), true);
  assert.equal(isPomodoroSession({ session_type: 'study', notes: JSON.stringify({ source: 'manual' }) }), false);
  assert.equal(isPomodoroSession({ session_type: 'pomodoro_focus', notes: '{}' }), true);
  assert.equal(isPomodoroSession({ session_type: 'simulated_exam', notes: JSON.stringify({ source: 'pomodoro' }) }), false);
});

test('counts Pomodoro focus stored as study sessions by source metadata', () => {
  const now = new Date('2026-12-14T15:00:00.000Z').getTime();
  const sessions = [
    { session_type: 'study', started_at: '2026-12-14T10:00:00.000Z', duration_seconds: 1500, notes: JSON.stringify({ source: 'pomodoro' }) },
    { session_type: 'study', started_at: '2026-12-14T11:00:00.000Z', duration_seconds: 3600, notes: JSON.stringify({ source: 'manual' }) },
    { session_type: 'simulated_exam', started_at: '2026-12-14T12:00:00.000Z', duration_seconds: 5000, notes: JSON.stringify({ source: 'pomodoro' }) }
  ];
  assert.equal(getDailyFocusMinutes(sessions, [], now), 25);
});

test('queries both legacy and current Pomodoro session types', async () => {
  const { POMODORO_SESSION_TYPES } = await import('../src/lib/pomodoro.js');
  assert.deepEqual(POMODORO_SESSION_TYPES, ['study', 'pomodoro_focus']);
});

test('clamps the draggable widget inside the visible viewport', async () => {
  const { clampPomodoroPosition } = await import('../src/lib/pomodoro.js');
  assert.deepEqual(
    clampPomodoroPosition({ x: 900, y: -20 }, { width: 1200, height: 800 }, { width: 340, height: 480 }),
    { x: 852, y: 8 },
  );
  assert.deepEqual(
    clampPomodoroPosition({ x: 0, y: 0 }, { width: 320, height: 900 }, { width: 300, height: 500 }),
    { x: 8, y: 8 },
  );
});

test('selects only unfinished local Pomodoro sessions for retry', async () => {
  const { getPendingPomodoroSessions } = await import('../src/lib/pomodoro.js');
  const pending = { id: 'local-1', date: '2026-12-14T12:25:00.000Z', synced: false };
  const synced = { id: 'local-2', date: '2026-12-14T11:25:00.000Z', synced: true };
  const invalid = { id: 'local-3', synced: false };
  assert.deepEqual(getPendingPomodoroSessions([pending, synced, invalid]), [pending]);
});

test('adds an offline focus block to live study metrics and replaces it after sync', async () => {
  const { mergeStudySessionRows } = await import('../src/lib/pomodoro.js');
  const pending = {
    id: 'local-focus-1',
    session_type: 'study',
    started_at: '2026-12-22T10:00:00.000Z',
    duration_seconds: 1500,
    local_pending: true,
  };
  const withPending = mergeStudySessionRows([], pending);
  assert.equal(withPending.length, 1);
  assert.equal(withPending[0].local_pending, true);

  const persisted = {
    id: 'remote-focus-1',
    client_session_id: 'local-focus-1',
    session_type: 'study',
    started_at: pending.started_at,
    duration_seconds: 1500,
  };
  const withPersisted = mergeStudySessionRows(withPending, persisted);
  assert.equal(withPersisted.length, 1);
  assert.equal(withPersisted[0].id, 'remote-focus-1');
  assert.equal(withPersisted[0].local_pending, undefined);
});

test('does not duplicate a focus session when its sync callback is repeated', async () => {
  const { mergeStudySessionRows } = await import('../src/lib/pomodoro.js');
  const persisted = {
    id: 'remote-focus-1',
    client_session_id: 'local-focus-1',
    session_type: 'study',
    duration_seconds: 1500,
  };
  const once = mergeStudySessionRows([], persisted);
  const twice = mergeStudySessionRows(once, persisted);
  assert.equal(twice.length, 1);
  assert.equal(twice[0].id, 'remote-focus-1');
});

test('recovers valid Pomodoro timestamps and migrates older entries without start times', async () => {
  const { getPomodoroSessionTimes } = await import('../src/lib/pomodoro.js');
  assert.deepEqual(getPomodoroSessionTimes({ startedAt: '2026-12-14T12:00:00.000Z', endedAt: '2026-12-14T12:25:00.000Z' }), {
    startedAt: '2026-12-14T12:00:00.000Z',
    endedAt: '2026-12-14T12:25:00.000Z',
  });
  assert.deepEqual(getPomodoroSessionTimes({ date: '2026-12-14T12:25:00.000Z' }), {
    startedAt: '2026-12-14T12:00:00.000Z',
    endedAt: '2026-12-14T12:25:00.000Z',
  });
  assert.equal(getPomodoroSessionTimes({ date: 'invalid' }), null);
});


test('preserves more than 200 study sessions when a Pomodoro session is added', async () => {
  const { mergeStudySessionRows } = await import('../src/lib/pomodoro.js');
  const previous = Array.from({ length: 250 }, (_, index) => ({ id: `session-${index}` }));
  const next = mergeStudySessionRows(previous, { id: 'new-pomodoro-session' });
  assert.equal(next.length, 251);
  assert.equal(next[0].id, 'new-pomodoro-session');
  assert.equal(next.some((row) => row.id === 'session-249'), true);
  assert.equal(next.some((row) => row.id === 'session-0'), true);
});

test('replaces an existing synced Pomodoro session without increasing history size', async () => {
  const { mergeStudySessionRows } = await import('../src/lib/pomodoro.js');
  const previous = [{ id: 'local-focus-1' }, ...Array.from({ length: 220 }, (_, index) => ({ id: `session-${index}` }))];
  const next = mergeStudySessionRows(previous, { id: 'remote-focus-1', client_session_id: 'local-focus-1' });
  assert.equal(next.length, 221);
  assert.equal(next[0].id, 'remote-focus-1');
  assert.equal(next.some((row) => row.id === 'local-focus-1'), false);
});
