import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAdaptiveStudyPlan, calculateAdaptiveDailyCapacity, calculateAdaptiveTargetHours } from '../src/lib/adaptive-study-plan.js';

const today = new Date(2026, 11, 14, 12, 0, 0);

test('calculates the daily target from remaining hours and calendar days to the eve of the exam', () => {
  const result = calculateAdaptiveStudyPlan({ targetHours: 63, maxDailyMinutes: 120, today, sessions: [] });
  assert.equal(result.daysRemaining, 41);
  assert.equal(result.requiredMinutesPerDay, 93);
  assert.equal(result.feasible, true);
});

test('recalculates the required average when days pass without study', () => {
  const result = calculateAdaptiveStudyPlan({
    targetHours: 63,
    maxDailyMinutes: 120,
    today: new Date(2026, 11, 15, 12, 0, 0),
    sessions: [],
  });
  assert.equal(result.daysRemaining, 40);
  assert.equal(result.requiredMinutesPerDay, 95);
});

test('subtracts completed focus sessions but ignores simulated exams and future sessions', () => {
  const result = calculateAdaptiveStudyPlan({
    targetHours: 63,
    maxDailyMinutes: 120,
    today,
    sessions: [
      { session_type: 'study', started_at: '2026-12-13T10:00:00.000Z', duration_seconds: 3600 },
      { session_type: 'simulated_exam', started_at: '2026-12-13T11:00:00.000Z', duration_seconds: 7200 },
      { session_type: 'study', started_at: '2026-12-15T10:00:00.000Z', duration_seconds: 3600 },
    ],
  });
  assert.equal(result.studiedHours, 1);
  assert.equal(result.remainingHours, 62);
});

test('flags an impossible target instead of exceeding the daily availability cap', () => {
  const result = calculateAdaptiveStudyPlan({ targetHours: 100, maxDailyMinutes: 120, today, sessions: [] });
  assert.equal(result.feasible, false);
  assert.equal(result.dailyTargetMinutes, 120);
  assert.ok(result.deficitHours > 0);
});


test('automatically raises daily capacity when recent completed study days exceed two hours', () => {
  const capacity = calculateAdaptiveDailyCapacity({
    today: new Date(2026, 11, 15, 12),
    sessions: [
      { session_type: 'study', started_at: '2026-12-14T08:00:00', duration_seconds: 9000 },
      { session_type: 'simulated_exam', started_at: '2026-12-14T12:00:00', duration_seconds: 14400 },
    ],
  });
  assert.equal(capacity, 150);
});

test('keeps the two-hour automatic baseline when recent study time is below two hours', () => {
  const capacity = calculateAdaptiveDailyCapacity({
    today: new Date(2026, 11, 15, 12),
    sessions: [{ session_type: 'study', started_at: '2026-12-14T08:00:00', duration_seconds: 3600 }],
  });
  assert.equal(capacity, 120);
});


test('converts a manual daily target into a total target while preserving completed study time', () => {
  const total = calculateAdaptiveTargetHours({
    today: new Date(2026, 11, 15, 12),
    maxDailyMinutes: 60,
    sessions: [
      { session_type: 'study', started_at: '2026-12-15T08:00:00', duration_seconds: 3600 },
      { session_type: 'study', started_at: '2026-12-14T08:00:00', duration_seconds: 1800 },
      { session_type: 'simulated_exam', started_at: '2026-12-15T09:00:00', duration_seconds: 7200 },
    ],
  });
  assert.equal(total, 40.5);
});


test('uses the configured manual daily capacity when manual mode is selected', async () => {
  const { resolveAdaptiveDailyCapacity } = await import('../src/lib/adaptive-study-plan.js');
  assert.equal(resolveAdaptiveDailyCapacity({ mode: 'manual', manualMinutes: 75, automaticMinutes: 180 }), 75);
});

test('uses a safe fallback for invalid manual capacity without a TDZ/self-reference', async () => {
  const { resolveAdaptiveDailyCapacity } = await import('../src/lib/adaptive-study-plan.js');
  assert.equal(resolveAdaptiveDailyCapacity({ mode: 'manual', manualMinutes: Number.NaN, fallbackMinutes: 120 }), 120);
  assert.equal(resolveAdaptiveDailyCapacity({ mode: 'manual', manualMinutes: 0, fallbackMinutes: 90 }), 90);
  assert.equal(resolveAdaptiveDailyCapacity({ mode: 'auto', automaticMinutes: 150, manualMinutes: 75 }), 150);
});
