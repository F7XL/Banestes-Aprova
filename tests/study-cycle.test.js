import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceStudyCycle, buildStudyCycle, recordTopicReview, recordTopicReviewResult, reviewIntervalDays, selectReviewQuestions } from '../src/lib/study-cycle.js';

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
  assert.equal(reviewIntervalDays(65), 2);
  assert.equal(reviewIntervalDays(80), 4);
  assert.equal(reviewIntervalDays(90), 7);
  assert.equal(reviewIntervalDays(98, 0), 14);
  assert.equal(reviewIntervalDays(98, 2), 21);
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

test('recalculates the next review from the latest assessed result', () => {
  const first = recordTopicReviewResult({}, 'g1', {
    accuracy: 45, total: 10, correct: 4, reviewedAt: '2026-12-14T12:00:00.000Z',
  });
  assert.equal(first.scheduled.intervalDays, 1);
  assert.equal(first.scheduled.lapses, 1);
  assert.equal(first.scheduled.streak, 0);
  const second = recordTopicReviewResult(first.state, 'g1', {
    accuracy: 90, total: 10, correct: 9, reviewedAt: '2026-12-15T12:00:00.000Z',
  });
  assert.equal(second.scheduled.intervalDays, 7);
  assert.equal(second.scheduled.streak, 1);
  assert.equal(second.scheduled.lapses, 1);
  const third = recordTopicReviewResult(second.state, 'g1', {
    accuracy: 98, total: 10, correct: 10, reviewedAt: '2026-12-22T12:00:00.000Z',
  });
  assert.equal(third.scheduled.intervalDays, 21);
  assert.equal(third.scheduled.streak, 2);
});

test('shows a scheduled review only when its recalculated due date arrives', () => {
  const scheduled = recordTopicReviewResult({}, 'g1', {
    accuracy: 90, total: 5, correct: 4, reviewedAt: '2026-12-14T12:00:00.000Z',
  }).state;
  const before = buildStudyCycle({ topics, subjects, questions, reviewState: scheduled, now: Date.parse('2026-12-20T12:00:00.000Z') });
  const due = buildStudyCycle({ topics, subjects, questions, reviewState: scheduled, now: Date.parse('2026-12-22T12:00:00.000Z') });
  assert.equal(before.dueReviews.some((item) => item.topicId === 'g1'), false);
  assert.equal(due.dueReviews.find((item) => item.topicId === 'g1')?.intervalDays, 7);
});

test('selects never-seen review questions first, then the least recently attempted', () => {
  const bank = [{ id: 'q1' }, { id: 'q2' }, { id: 'q3' }];
  const attempts = [
    { topic_id: 'g1', question_id: 'q1', attempted_at: '2026-12-13T12:00:00.000Z' },
    { topic_id: 'g1', question_id: 'q2', attempted_at: '2026-12-10T12:00:00.000Z' },
  ];
  assert.deepEqual(selectReviewQuestions(bank, attempts, 'g1', 3).map((item) => item.id), ['q3', 'q2', 'q1']);
});

test('does not create a review schedule without a valid assessment', () => {
  const result = recordTopicReviewResult({}, 'g1', { accuracy: null, total: 0 });
  assert.equal(result.scheduled, null);
  assert.deepEqual(result.state, {});
});

test('derives review accuracy from correct and total answers when percentage is omitted', () => {
  const result = recordTopicReviewResult({}, 'g1', {
    accuracy: null, total: 4, correct: 3, reviewedAt: '2026-12-14T12:00:00.000Z',
  });
  assert.equal(result.scheduled.accuracy, 75);
  assert.equal(result.scheduled.intervalDays, 4);
});

test('rotates local questions that do not have explicit ids using their stable bank index', () => {
  const bank = [{ text: 'A' }, { text: 'B' }];
  const attempts = [{ topic_id: 'g1', question_id: '0', attempted_at: '2026-12-13T12:00:00.000Z' }];
  assert.deepEqual(selectReviewQuestions(bank, attempts, 'g1', 2).map((item) => item.text), ['B', 'A']);
});

test('counts an identical local and persisted answer once in topic performance', () => {
  const attempt = { user_id: 'student-1', topic_id: 'g1', question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-13T10:00:00.000Z' };
  const result = buildStudyCycle({ topics, subjects, questions, attempts: [attempt, { ...attempt, source: 'review-offline' }], now });
  assert.equal(result.performanceByTopic.g1.total, 1);
  assert.equal(result.performanceByTopic.g1.accuracy, 0);
});

test('uses the same 180-day evidence window as the mastery map for unscheduled reviews', () => {
  const staleWrong = {
    topic_id: 'g1', question_id: 'q1', selected_option: 'A', is_correct: false,
    attempted_at: new Date(now - 200 * 86400000).toISOString(),
  };
  const recentCorrect = {
    topic_id: 'g1', question_id: 'q1', selected_option: 'B', is_correct: true,
    attempted_at: new Date(now - 86400000).toISOString(),
  };
  const result = buildStudyCycle({ topics, subjects, questions, attempts: [staleWrong, recentCorrect], now });
  assert.equal(result.performanceByTopic.g1.total, 1);
  assert.equal(result.performanceByTopic.g1.accuracy, 100);
  assert.equal(result.dueReviews.some((item) => item.topicId === 'g1'), false);
});

test('allows an explicit review evidence window and excludes attempts outside it', () => {
  const result = buildStudyCycle({
    topics, subjects, questions,
    attempts: [
      { topic_id: 'g1', question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-13T10:00:00.000Z' },
      { topic_id: 'g1', question_id: 'q1', selected_option: 'B', is_correct: true, attempted_at: '2026-12-01T10:00:00.000Z' },
    ],
    now, windowDays: 7,
  });
  assert.equal(result.performanceByTopic.g1.total, 1);
  assert.equal(result.performanceByTopic.g1.accuracy, 0);
});
