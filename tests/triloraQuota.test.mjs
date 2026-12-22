import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTriloraQuota, getTriloraQuotaPercent } from '../src/lib/trilora-quota.js';

test('new account starts with five requests available', () => {
  assert.deepEqual(normalizeTriloraQuota({ used: 0, daily_limit: 5 }), {
    used: 0, dailyLimit: 5, remaining: 5, resetsAt: null, timezone: 'UTC',
  });
});

test('quota reports remaining requests for the current user', () => {
  assert.deepEqual(normalizeTriloraQuota({ used: 3, daily_limit: 5 }), {
    used: 3, dailyLimit: 5, remaining: 2, resetsAt: null, timezone: 'UTC',
  });
});

test('quota display clamps invalid or over-limit values', () => {
  assert.equal(normalizeTriloraQuota({ used: 99 }).remaining, 0);
  assert.equal(normalizeTriloraQuota({ used: -4 }).used, 0);
  assert.equal(getTriloraQuotaPercent(2), 40);
  assert.equal(getTriloraQuotaPercent(99), 100);
});

test('quota reset timestamp is displayed in UTC, matching its label', () => {
  assert.equal(normalizeTriloraQuota({}).timezone, 'UTC');
  assert.equal(
    (await import('../src/lib/trilora-quota.js')).formatTriloraQuotaReset('2026-12-22T12:00:00.000Z'),
    new Date('2026-12-22T12:00:00.000Z').toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'UTC',
    }),
  );
});
