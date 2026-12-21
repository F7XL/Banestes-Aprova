import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPerformanceDashboard } from '../src/lib/performance-dashboard.js';

const now = Date.parse('2026-12-14T12:00:00.000Z');
const subjects = [
  { id: 's1', name: 'Português', weight: 1, exam_block: 'general' },
  { id: 's2', name: 'Bancários', weight: 2, exam_block: 'specific' },
];
const topics = [
  { id: 't1', subject_id: 's1', title: 'Crase' },
  { id: 't2', subject_id: 's2', title: 'Crédito' },
];
const questions = [
  { id: 'q1', topic_id: 't1' },
  { id: 'q2', topic_id: 't2' },
];
const attempts = [
  { question_id: 'q1', is_correct: true, attempted_at: '2026-12-14T10:00:00.000Z' },
  { question_id: 'q1', is_correct: false, attempted_at: '2026-12-13T10:00:00.000Z' },
  { question_id: 'q2', is_correct: false, attempted_at: '2026-12-12T10:00:00.000Z' },
  { question_id: 'q2', is_correct: false, attempted_at: '2026-12-11T10:00:00.000Z' },
  { question_id: 'q1', is_correct: false, attempted_at: '2026-08-01T10:00:00.000Z' },
];

test('calculates recent overall and per-subject accuracy, excluding old attempts', () => {
  const result = buildPerformanceDashboard({ subjects, topics, questions, attempts, now });
  assert.deepEqual(result.overall, { total: 4, correct: 1, accuracy: 25 });
  assert.equal(result.subjects.find((row) => row.subjectId === 's2').accuracy, 0);
  assert.equal(result.subjects.find((row) => row.subjectId === 's2').weight, 2);
});

test('ranks repeated errors by topic and builds six weekly buckets', () => {
  const result = buildPerformanceDashboard({ subjects, topics, questions, attempts, now });
  assert.equal(result.topicErrors[0].title, 'Crédito');
  assert.equal(result.topicErrors[0].errors, 2);
  assert.equal(result.weekly.length, 6);
  assert.equal(result.weekly.reduce((sum, row) => sum + row.total, 0), 4);
});

test('converts mock results and recorded sessions into dashboard metrics', () => {
  const result = buildPerformanceDashboard({
    subjects, topics, questions, attempts: [],
    mockHistory: [{ date: '2026-12-13T10:00:00.000Z', weighted: 7, earnedWeight: 77, maxWeight: 110 }],
    sessions: [{ started_at: '2026-12-13T09:00:00.000Z', duration_seconds: 3600, session_type: 'study' }],
    now,
  });
  assert.equal(result.mockTrend[0].earnedWeight, 77);
  assert.equal(result.mockTrend[0].accuracy, 70);
  assert.equal(result.study.minutes, 60);
  assert.equal(result.study.sessionTypes.study, 1);
});

test('uses local calendar dates for weekly buckets across UTC boundaries', () => {
  const previousTz = process.env.TZ;
  process.env.TZ = 'Asia/Tokyo';
  try {
    const localMonday = Date.parse('2026-12-14T00:30:00+09:00');
    const result = buildPerformanceDashboard({
      subjects, topics, questions,
      attempts: [{
        question_id: 'q1',
        is_correct: true,
        attempted_at: '2026-12-14T00:10:00+09:00',
      }],
      now: localMonday,
    });
    assert.equal(result.weekly.at(-1).week, '2026-12-14');
    assert.equal(result.weekly.at(-1).total, 1);
  } finally {
    if (previousTz === undefined) delete process.env.TZ;
    else process.env.TZ = previousTz;
  }
});

test('treats null earnedWeight as missing but preserves an explicit zero', () => {
  const result = buildPerformanceDashboard({
    mockHistory: [
      { date: '2026-12-13T10:00:00.000Z', weighted: 7, earnedWeight: null, maxWeight: 10 },
      { date: '2026-12-14T10:00:00.000Z', weighted: 0, earnedWeight: 0, maxWeight: 10 },
    ], now,
  });
  assert.equal(result.mockTrend[0].earnedWeight, 7);
  assert.equal(result.mockTrend[0].accuracy, 70);
  assert.equal(result.mockTrend[1].earnedWeight, 0);
  assert.equal(result.mockTrend[1].accuracy, 0);
});

test('handles null collections without throwing', () => {
  const result = buildPerformanceDashboard({ subjects: null, topics: null, questions: null, attempts: null, mockHistory: null, sessions: null, now });
  assert.equal(result.overall.total, 0);
  assert.equal(result.study.sessions, 0);
});

test('handles an empty history without inventing a score', () => {
  const result = buildPerformanceDashboard({ now });
  assert.equal(result.overall.accuracy, null);
  assert.equal(result.subjects.length, 0);
  assert.equal(result.mockTrend.length, 0);
});


test('excludes unanswered mock-exam items from accuracy and topic errors', () => {
  const result = buildPerformanceDashboard({
    subjects, topics, questions,
    attempts: [
      { question_id: 'q2', selected_option: null, is_correct: false, attempted_at: '2026-12-14T10:00:00.000Z' },
      { question_id: 'q2', selected_option: '', is_correct: false, attempted_at: '2026-12-14T10:01:00.000Z' },
    ],
    now,
  });
  assert.deepEqual(result.overall, { total: 0, correct: 0, accuracy: null });
  assert.equal(result.topicErrors.length, 0);
  assert.equal(result.hasAttemptData, false);
});

test('includes topic-scoped local practice attempts without database question rows', () => {
  const result = buildPerformanceDashboard({
    subjects, topics, questions: [],
    attempts: [
      { topic_id: 't1', question_id: 'local-1', is_correct: true, selected_option: 'A', attempted_at: '2026-12-14T10:00:00.000Z' },
      { topic_id: 't1', question_id: 'local-2', is_correct: false, selected_option: 'B', attempted_at: '2026-12-14T11:00:00.000Z' },
    ],
    now,
  });
  assert.deepEqual(result.overall, { total: 2, correct: 1, accuracy: 50 });
  assert.equal(result.subjects.find((row) => row.subjectId === 's1').accuracy, 50);
});

test('compares current performance with the previous equivalent 42-day period', () => {
  const result = buildPerformanceDashboard({
    subjects, topics, questions,
    attempts: [
      { question_id: 'q1', is_correct: true, attempted_at: '2026-12-10T10:00:00.000Z' },
      { question_id: 'q1', is_correct: true, attempted_at: '2026-12-11T10:00:00.000Z' },
      { question_id: 'q1', is_correct: true, attempted_at: '2026-12-12T10:00:00.000Z' },
      { question_id: 'q1', is_correct: true, attempted_at: '2026-10-10T10:00:00.000Z' },
      { question_id: 'q1', is_correct: false, attempted_at: '2026-10-11T10:00:00.000Z' },
    ],
    now,
  });
  assert.equal(result.overall.accuracy, 100);
  assert.equal(result.comparison.previousAccuracy, 50);
  assert.equal(result.comparison.accuracyDelta, 50);
  assert.equal(result.subjects[0].accuracyDelta, 50);
  assert.equal(result.topicPerformance[0].accuracyDelta, 50);
});
test('reports no comparison when the previous period has no evidence', () => {
  const result = buildPerformanceDashboard({
    subjects, topics, questions,
    attempts: [{ question_id: 'q1', is_correct: true, attempted_at: '2026-12-10T10:00:00.000Z' }],
    now,
  });
  assert.equal(result.comparison.previousAccuracy, null);
  assert.equal(result.comparison.accuracyDelta, null);
  assert.equal(result.subjects[0].accuracyDelta, null);
});
test('compares recorded study time with the previous 42-day period', () => {
  const result = buildPerformanceDashboard({
    sessions: [
      { started_at: '2026-12-10T09:00:00.000Z', duration_seconds: 3600, session_type: 'study' },
      { started_at: '2026-10-10T09:00:00.000Z', duration_seconds: 1800, session_type: 'study' },
    ],
    now,
  });
  assert.equal(result.comparison.studyMinutesDelta, 30);
  assert.equal(result.comparison.previousStudyMinutes, 30);
});
