import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudyConsistency,
  calculateStudyStreak,
  calculateWeeklyStudyGoals,
  normalizeRestWeekdays,
} from '../src/lib/study-consistency.js';
import { buildPerformanceDashboard } from '../src/lib/performance-dashboard.js';

test('keeps a streak across a configured rest day', () => {
  const now = Date.parse('2026-12-14T15:00:00'); // Monday
  const sessions = [
    { started_at: '2026-12-11T10:00:00', duration_seconds: 1500 }, // Friday
    { started_at: '2026-12-12T10:00:00', duration_seconds: 1500 }, // Saturday
    { started_at: '2026-12-14T10:00:00', duration_seconds: 1500 }, // Monday
  ];
  const withoutRest = calculateStudyStreak({ sessions, restWeekdays: [], now });
  const withSundayRest = calculateStudyStreak({ sessions, restWeekdays: [0], now });
  assert.equal(withoutRest.streak, 1);
  assert.equal(withSundayRest.streak, 3);
  assert.equal(withSundayRest.studiedToday, true);
});

test('does not break the streak on a rest day that has not been studied yet', () => {
  const now = Date.parse('2026-12-13T18:00:00'); // Sunday
  const sessions = [
    { started_at: '2026-12-11T10:00:00', duration_seconds: 1800 },
    { started_at: '2026-12-12T10:00:00', duration_seconds: 1800 },
  ];
  const result = calculateStudyStreak({ sessions, restWeekdays: [0], now });
  assert.equal(result.restToday, true);
  assert.equal(result.studiedToday, false);
  assert.equal(result.streak, 2);
});

test('counts question attempts as studied days and ignores unanswered rows', () => {
  const now = Date.parse('2026-12-14T20:00:00');
  const attempts = [
    { attempted_at: '2026-12-14T09:00:00', selected_option: 'A' },
    { attempted_at: '2026-12-13T09:00:00', selected_option: null },
    { attempted_at: '2026-12-12T09:00:00', selected_option: 'C' },
  ];
  const result = calculateStudyStreak({ attempts, restWeekdays: [0], now });
  assert.equal(result.streak, 2);
});

test('computes weekly net hours and solved questions against configurable goals', () => {
  const now = Date.parse('2026-12-16T12:00:00'); // Wednesday
  const weekly = calculateWeeklyStudyGoals({
    sessions: [
      { started_at: '2026-12-14T10:00:00', duration_seconds: 3600 },
      { started_at: '2026-12-15T10:00:00', duration_seconds: 1800 },
      { started_at: '2026-12-07T10:00:00', duration_seconds: 7200 },
    ],
    attempts: [
      { attempted_at: '2026-12-14T11:00:00', selected_option: 'B' },
      { attempted_at: '2026-12-16T11:00:00', selected_option: 'A' },
      { attempted_at: '2026-12-16T11:10:00', selected_option: null },
      { attempted_at: '2026-12-08T11:00:00', selected_option: 'D' },
    ],
    weeklyHourGoal: 5,
    weeklyQuestionGoal: 10,
    now,
  });
  assert.equal(weekly.hours, 1.5);
  assert.equal(weekly.questions, 2);
  assert.equal(weekly.hourProgress, 30);
  assert.equal(weekly.questionProgress, 20);
});

test('exposes consistency metrics from the performance dashboard inputs', () => {
  const now = Date.parse('2026-12-14T15:00:00');
  const dashboard = buildPerformanceDashboard({
    sessions: [{ started_at: '2026-12-14T10:00:00', duration_seconds: 3600, session_type: 'study' }],
    attempts: [{ question_id: 'q1', attempted_at: '2026-12-14T11:00:00', selected_option: 'A', is_correct: true }],
    restWeekdays: [0],
    weeklyHourGoal: 2,
    weeklyQuestionGoal: 4,
    now,
  });
  assert.equal(dashboard.consistency.streak.streak, 1);
  assert.equal(dashboard.consistency.weekly.hours, 1);
  assert.equal(dashboard.consistency.weekly.questions, 1);
  assert.deepEqual(normalizeRestWeekdays(['0', 0, 9, 'x']), [0]);
  assert.equal(buildStudyConsistency({ restWeekdays: [6, 0] }).restWeekdays.join(','), '0,6');
});
