import test from 'node:test';
import assert from 'node:assert/strict';

const DAILY_LIMIT = 5;

function quotaSnapshot(used) {
  const safeUsed = Math.max(0, Math.min(DAILY_LIMIT, Number(used) || 0));
  return { used: safeUsed, daily_limit: DAILY_LIMIT, remaining: DAILY_LIMIT - safeUsed };
}

test('quota starts with five requests available', () => {
  assert.deepEqual(quotaSnapshot(0), { used: 0, daily_limit: 5, remaining: 5 });
});

test('quota reports remaining requests for a user', () => {
  assert.deepEqual(quotaSnapshot(3), { used: 3, daily_limit: 5, remaining: 2 });
});

test('quota never reports a negative remaining balance', () => {
  assert.deepEqual(quotaSnapshot(9), { used: 5, daily_limit: 5, remaining: 0 });
});
