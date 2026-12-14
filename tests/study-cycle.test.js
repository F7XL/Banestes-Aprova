import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceStudyCycle, buildStudyCycle, recordTopicReview, reviewIntervalDays } from '../src/lib/study-cycle.js';

const now = Date.parse('2026-12-14T12:00:00.000Z');
const subjects = [
  { id: 'general', name: 'Língua Portuguesa', weight: 1, exam_block: 'general' },
  { id: 'specific', name: 'Conhecimentos Bancários/Securitários', weight: 2, exam_block: 'specific' },
];
const topics = [
  { id: 'g1', subject_id: 'general', title: 'Interpretação' },
  { id: 'g2', subject_id: 'general', title: 'Crase' },
  { id: 's1', subject_id: 'specific', title: 'Sistema Financeiro' },
  { id: 's2', subject_id: 'specific', title: 'Produtos bancários' },
];
const questions = [
  { id: 'q1', topic_id: 'g1' },
  { id: 'q2', topic_id: 's1' },
];

test('sets shorter review intervals for weak topics', () => {
  assert.equal(reviewIntervalDays(40), 1);
  assert.equal(reviewIntervalDays(70), 3);
  assert.equal(reviewIntervalDays(90), 7);
  assert.equal(reviewIntervalDays(98), 14);
});

test('schedules overdue reviews using direct topic ids for local practice questions', () => {
  const attempts = [
    { topic_id: 'g1', question_id: 'local-q1', is_correct: false, selected_option: 'B', attempted_at: '2026-12-12T10:00:00.000Z' },
    { topic_id: 'g1', question_id: 'local-q2', is_correct: false, selected_option: 'A', attempted_at: '2026-12-13T10:00:00.000Z' },
    { topic_id: 's1', question_id: 'q2', is_correct: true, selected_option: 'C', attempted_at: '2026-11-30T11:00:00.000Z' },
  ];
  const result = buildStudyCycle({ topics, subjects, questions, attempts, now });
  assert.equal(result.dueReviews[0].topicId, 'g1');
  assert.equal(result.dueReviews[0].accuracy, 0);
  assert.equal(result.dueReviews[0].intervalDays, 1);
  assert.ok(result.dueReviews.some((row) => row.topicId === 's1'));
});

test('does not schedule unanswered questions or future attempts', () => {
  const result = buildStudyCycle({
    topics, subjects, questions,
    attempts: [
      { topic_id: 'g1', is_correct: false, selected_option: null, attempted_at: '2026-12-10T10:00:00.000Z' },
      { topic_id: 'g1', is_correct: false, selected_option: 'A', attempted_at: '2026-12-15T10:00:00.000Z' },
    ],
    now,
  });
  assert.equal(result.dueReviews.length, 0);
});

test('creates a weighted subject cycle with more slots for high-weight exam content', () => {
  const result = buildStudyCycle({ topics, subjects, now });
  const generalSlots = result.cycle.filter((item) => item.subjectId === 'general').length;
  const specificSlots = result.cycle.filter((item) => item.subjectId === 'specific').length;
  assert.equal(generalSlots, 10);
  assert.equal(specificSlots, 30);
  assert.equal(result.totalCycleItems, 40);
});

test('advances the cycle and records reviews without mutating prior state', () => {
  const initial = { cursor: 2, reviewedAtByTopic: {} };
  const advanced = advanceStudyCycle(initial, 5);
  const reviewed = recordTopicReview(initial, 'g1', '2026-12-14T12:00:00.000Z');
  assert.equal(advanced.cursor, 3);
  assert.deepEqual(initial, { cursor: 2, reviewedAtByTopic: {} });
  assert.equal(reviewed.reviewedAtByTopic.g1, '2026-12-14T12:00:00.000Z');
});
