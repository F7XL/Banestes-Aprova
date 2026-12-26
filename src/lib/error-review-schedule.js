import { getLocalDateKey } from './local-date.js';
import { mutateUserQueue } from './user-queue.js';
import { readStoredJson } from './study-utils.js';

export const ERROR_REVIEW_INTERVALS = [1, 3, 7, 14];

export function errorReviewStorageKey() {
  return 'trilora-error-review-schedule';
}

export function nextReviewIntervalDays(consecutiveCorrect) {
  const streak = Math.max(0, Number(consecutiveCorrect) || 0);
  if (streak <= 0) return ERROR_REVIEW_INTERVALS[0];
  return ERROR_REVIEW_INTERVALS[Math.min(streak, ERROR_REVIEW_INTERVALS.length) - 1];
}

export function addLocalDays(value, days) {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (!Number.isFinite(date.getTime())) throw new RangeError('Invalid date');
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + Number(days || 0));
  return getLocalDateKey(date);
}

export function isReviewDue(record, now = new Date()) {
  if (!record?.nextReviewDate) return true;
  return String(record.nextReviewDate) <= getLocalDateKey(now);
}

export function readErrorReviewSchedule(storage, userId) {
  const key = errorReviewStorageKey();
  if (!storage || !userId) return [];
  const rows = readStoredJson(storage, key, []);
  return (Array.isArray(rows) ? rows : []).filter((row) => row?.userId === userId && row?.questionId);
}

export function buildDueErrorReviews(entries = [], schedule = [], now = new Date()) {
  const byQuestion = new Map();
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (!entry?.retryable || !entry.questionId) continue;
    const previous = byQuestion.get(entry.questionId);
    if (!previous || Date.parse(entry.date || '') > Date.parse(previous.date || '')) byQuestion.set(entry.questionId, entry);
  }
  const scheduleByQuestion = new Map((Array.isArray(schedule) ? schedule : []).map((row) => [String(row.questionId), row]));
  return [...byQuestion.values()].filter((entry) => {
    if (entry.retriedSuccessfully && !scheduleByQuestion.has(String(entry.questionId))) return false;
    const record = scheduleByQuestion.get(String(entry.questionId));
    if (!record) return !entry.retriedSuccessfully;
    return isReviewDue(record, now);
  }).sort((a, b) => Date.parse(a.date || '') - Date.parse(b.date || ''));
}

export function scheduleAfterRetry({
  userId,
  questionId,
  isCorrect,
  previous = null,
  now = new Date(),
} = {}) {
  const consecutiveCorrect = isCorrect ? Math.max(0, Number(previous?.consecutiveCorrect) || 0) + 1 : 0;
  const intervalDays = nextReviewIntervalDays(consecutiveCorrect);
  return {
    id: String(questionId),
    userId,
    questionId: String(questionId),
    consecutiveCorrect,
    intervalDays,
    lastReviewedAt: (now instanceof Date ? now : new Date(now)).toISOString(),
    lastResult: isCorrect ? 'correct' : 'incorrect',
    nextReviewDate: addLocalDays(now, intervalDays),
  };
}

export function seedErrorReviewRecord({ userId, questionId, errorDate, now = new Date() } = {}) {
  return {
    id: String(questionId),
    userId,
    questionId: String(questionId),
    consecutiveCorrect: 0,
    intervalDays: 1,
    lastReviewedAt: errorDate || (now instanceof Date ? now : new Date(now)).toISOString(),
    lastResult: 'incorrect',
    nextReviewDate: getLocalDateKey(now),
  };
}

export function persistErrorReviewSchedule(storage, userId, records) {
  const key = errorReviewStorageKey();
  return mutateUserQueue(storage, key, userId, () => (Array.isArray(records) ? records : []), { identityField: 'questionId', maxItems: 2000 });
}

export async function upsertErrorReviewRecord(storage, userId, record) {
  const key = errorReviewStorageKey();
  if (!record?.questionId) return { ok: false, records: [] };
  return mutateUserQueue(storage, key, userId, (current) => {
    const next = current.filter((row) => String(row.questionId) !== String(record.questionId));
    next.push({ ...record, userId, id: String(record.questionId), questionId: String(record.questionId) });
    return next;
  }, { identityField: 'questionId', maxItems: 2000 });
}

export async function ensureErrorReviewSchedule(storage, userId, entries = [], now = new Date()) {
  const existing = readErrorReviewSchedule(storage, userId);
  const known = new Set(existing.map((row) => String(row.questionId)));
  const seeded = [...existing];
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (!entry?.retryable || !entry.questionId || known.has(String(entry.questionId))) continue;
    if (entry.retriedSuccessfully) continue;
    seeded.push(seedErrorReviewRecord({ userId, questionId: entry.questionId, errorDate: entry.date, now }));
    known.add(String(entry.questionId));
  }
  if (seeded.length !== existing.length) await persistErrorReviewSchedule(storage, userId, seeded);
  return seeded;
}
