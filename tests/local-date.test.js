import test from 'node:test';
import assert from 'node:assert/strict';
import { getLocalDateKey, getMsUntilNextLocalDay } from '../src/lib/local-date.js';

test('builds the date key from local calendar fields without converting to UTC', () => {
  assert.equal(getLocalDateKey(new Date(2026, 11, 14, 23, 59, 30)), '2026-12-14');
});

test('schedules the next local midnight across month and year boundaries', () => {
  const beforeNewYear = new Date(2026, 11, 31, 23, 59, 30);
  const wait = getMsUntilNextLocalDay(beforeNewYear);
  assert.equal(getLocalDateKey(new Date(beforeNewYear.getTime() + wait)), '2027-01-01');
  assert.ok(wait > 0 && wait < 60_000);
});

test('uses the actual local day duration for next-midnight scheduling', () => {
  const now = new Date(2026, 5, 14, 12, 0, 0);
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  assert.equal(getMsUntilNextLocalDay(now), nextMidnight.getTime() - now.getTime() + 25);
});
