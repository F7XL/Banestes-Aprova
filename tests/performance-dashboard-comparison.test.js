import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPerformanceDashboard } from '../src/lib/performance-dashboard.js';

const now = Date.parse('2026-12-14T12:00:00.000Z');
const subjects = [{ id: 's1', name: 'Português', weight: 1, exam_block: 'general' }];
const topics = [{ id: 't1', subject_id: 's1', title: 'Crase' }];
const questions = [{ id: 'q1', topic_id: 't1' }];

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
