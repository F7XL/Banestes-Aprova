import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addLocalDays,
  buildDueErrorReviews,
  ensureErrorReviewSchedule,
  errorReviewStorageKey,
  nextReviewIntervalDays,
  readErrorReviewSchedule,
  scheduleAfterRetry,
} from '../src/lib/error-review-schedule.js';

function makeStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('uses 1, 3, 7 and 14 day intervals from consecutive correct retries', () => {
  assert.equal(nextReviewIntervalDays(0), 1);
  assert.equal(nextReviewIntervalDays(1), 1);
  assert.equal(nextReviewIntervalDays(2), 3);
  assert.equal(nextReviewIntervalDays(3), 7);
  assert.equal(nextReviewIntervalDays(4), 14);
  assert.equal(nextReviewIntervalDays(8), 14);
});

test('resets the interval after a missed retry and isolates storage by user', async () => {
  const storage = makeStorage();
  const first = scheduleAfterRetry({ userId: 'u1', questionId: 'q1', isCorrect: true, previous: null, now: new Date('2026-12-20T12:00:00') });
  assert.equal(first.consecutiveCorrect, 1);
  assert.equal(first.intervalDays, 1);
  assert.equal(first.nextReviewDate, addLocalDays(new Date('2026-12-20T12:00:00'), 1));

  const second = scheduleAfterRetry({ userId: 'u1', questionId: 'q1', isCorrect: true, previous: first, now: new Date('2026-12-21T12:00:00') });
  assert.equal(second.consecutiveCorrect, 2);
  assert.equal(second.intervalDays, 3);

  const missed = scheduleAfterRetry({ userId: 'u1', questionId: 'q1', isCorrect: false, previous: second, now: new Date('2026-12-24T12:00:00') });
  assert.equal(missed.consecutiveCorrect, 0);
  assert.equal(missed.intervalDays, 1);

  const entries = [{ questionId: 'q1', retryable: true, retriedSuccessfully: false, date: '2026-12-20T10:00:00.000Z' }];
  await ensureErrorReviewSchedule(storage, 'u1', entries, new Date('2026-12-26T12:00:00'));
  await ensureErrorReviewSchedule(storage, 'u2', [{ questionId: 'q9', retryable: true, date: '2026-12-20T10:00:00.000Z' }], new Date('2026-12-26T12:00:00'));
  assert.equal(errorReviewStorageKey(), 'trilora-error-review-schedule');
  assert.deepEqual(readErrorReviewSchedule(storage, 'u1').map((row) => row.questionId), ['q1']);
  assert.deepEqual(readErrorReviewSchedule(storage, 'u2').map((row) => row.questionId), ['q9']);
  const stored = JSON.parse(storage.getItem('trilora-error-review-schedule'));
  assert.equal(stored.filter((row) => row.userId === 'u1').length, 1);
  assert.equal(stored.filter((row) => row.userId === 'u2').length, 1);
});

test('lists overdue retryable errors for today and skips questions already answered correctly', () => {
  const entries = [
    { id: 'e1', questionId: 'q1', retryable: true, retriedSuccessfully: false, date: '2026-12-20T10:00:00.000Z' },
    { id: 'e2', questionId: 'q2', retryable: true, retriedSuccessfully: true, date: '2026-12-18T10:00:00.000Z' },
    { id: 'e3', questionId: 'q3', retryable: true, retriedSuccessfully: false, date: '2026-12-21T10:00:00.000Z' },
  ];
  const schedule = [
    { userId: 'u1', questionId: 'q1', nextReviewDate: '2026-12-26' },
    { userId: 'u1', questionId: 'q3', nextReviewDate: '2026-12-30' },
  ];
  const due = buildDueErrorReviews(entries, schedule, new Date('2026-12-26T15:00:00'));
  assert.deepEqual(due.map((entry) => entry.questionId), ['q1']);
});
