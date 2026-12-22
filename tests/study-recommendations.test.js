import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeTopicPerformance } from '../src/lib/study-recommendations.js';

const now = Date.parse('2026-12-14T12:00:00.000Z');
const subjects = [
  { id: 's1', name: 'Português', weight: 1, exam_block: 'general' },
  { id: 's2', name: 'Bancários', weight: 2, exam_block: 'specific' },
];
const topics = [
  { id: 't1', subject_id: 's1', title: 'Crase' },
  { id: 't2', subject_id: 's2', title: 'Crédito' },
  { id: 't3', subject_id: 's2', title: 'Risco' },
];
const questions = [
  { id: 'q1', topic_id: 't1' },
  { id: 'q1b', topic_id: 't1' },
  { id: 'q2', topic_id: 't2' },
  { id: 'q3', topic_id: 't3' },
];

test('ranks weak topics ahead of new topics and applies edital weight', () => {
  const attempts = [
    { question_id: 'q1', is_correct: false, attempted_at: '2026-12-13T10:00:00.000Z' },
    { question_id: 'q1', is_correct: false, attempted_at: '2026-12-13T11:00:00.000Z' },
    { question_id: 'q1b', is_correct: false, attempted_at: '2026-12-13T11:30:00.000Z' },
    { question_id: 'q2', is_correct: true, attempted_at: '2026-12-13T10:00:00.000Z' },
    { question_id: 'q2', is_correct: false, attempted_at: '2026-12-13T11:00:00.000Z' },
  ];
  const result = summarizeTopicPerformance({ topics, subjects, questions, attempts, now });
  assert.equal(result[0].topicId, 't1');
  assert.equal(result[0].category, 'weak');
  assert.equal(result[0].accuracy, 0);
  assert.equal(result.find((item) => item.topicId === 't3').category, 'new');
  assert.equal(result.find((item) => item.topicId === 't1').uniqueQuestions, 2);
});

test('ignores attempts older than 90 days and unknown question IDs', () => {
  const attempts = [
    { question_id: 'q1', is_correct: false, attempted_at: '2026-08-01T10:00:00.000Z' },
    { question_id: 'unknown', is_correct: false, attempted_at: '2026-12-13T10:00:00.000Z' },
  ];
  const result = summarizeTopicPerformance({ topics, subjects, questions, attempts, now });
  assert.equal(result.find((item) => item.topicId === 't1').total, 0);
  assert.equal(result.find((item) => item.topicId === 't1').category, 'new');
});

test('identifies review topics and respects the requested result limit', () => {
  const attempts = Array.from({ length: 5 }, (_, index) => ({
    question_id: 'q2',
    is_correct: index < 4,
    attempted_at: new Date(now - index * 1000).toISOString(),
  }));
  const result = summarizeTopicPerformance({ topics, subjects, questions, attempts, completed: { t3: true }, now, limit: 3 });
  assert.equal(result.length, 3);
  assert.equal(result.find((item) => item.topicId === 't2').category, 'reinforce');
});


test('does not classify unanswered exam items as weak topics', () => {
  const attempts = [
    { question_id: 'q2', selected_option: null, is_correct: false, attempted_at: '2026-12-14T10:00:00.000Z' },
    { question_id: 'q2', selected_option: '', is_correct: false, attempted_at: '2026-12-14T11:00:00.000Z' },
  ];
  const result = summarizeTopicPerformance({ topics, subjects, questions, attempts, now });
  const credit = result.find((item) => item.topicId === 't2');
  assert.equal(credit.total, 0);
  assert.equal(credit.correct, 0);
  assert.equal(credit.category, 'new');
});

test('ignores attempts with invalid or future timestamps', () => {
  const attempts = [
    { question_id: 'q1', is_correct: false, attempted_at: 'not-a-date' },
    { question_id: 'q1', is_correct: false, attempted_at: '2026-12-15T10:00:00.000Z' },
  ];
  const result = summarizeTopicPerformance({ topics, subjects, questions, attempts, now });
  const crase = result.find((item) => item.topicId === 't1');
  assert.equal(crase.total, 0);
  assert.equal(crase.category, 'new');
  assert.equal(crase.lastAttemptAt, null);
});

test('uses topic-scoped local practice attempts when question IDs are not in the database', () => {
  const attempts = [
    { topic_id: 't1', question_id: 'local-1', is_correct: false, selected_option: 'B', attempted_at: '2026-12-13T10:00:00.000Z' },
    { topic_id: 't1', question_id: 'local-2', is_correct: false, selected_option: 'A', attempted_at: '2026-12-13T11:00:00.000Z' },
  ];
  const result = summarizeTopicPerformance({ topics, subjects, questions: [], attempts, now });
  assert.equal(result.find((item) => item.topicId === 't1').total, 2);
  assert.equal(result.find((item) => item.topicId === 't1').accuracy, 0);
  assert.equal(result.find((item) => item.topicId === 't1').category, 'reinforce');
});

test('does not classify repeated answers to one question as a weak topic', () => {
  const attempts = Array.from({ length: 4 }, (_, index) => ({
    question_id: 'q1', selected_option: 'A', is_correct: false,
    attempted_at: new Date(now - index * 1000).toISOString(),
  }));
  const item = summarizeTopicPerformance({ topics, subjects, questions, attempts, now }).find((row) => row.topicId === 't1');
  assert.equal(item.total, 4);
  assert.equal(item.uniqueQuestions, 1);
  assert.equal(item.category, 'reinforce');
});

test('classifies low performance as weak only after three answers across two questions', () => {
  const attempts = [
    { question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-13T10:00:00.000Z' },
    { question_id: 'q1', selected_option: 'B', is_correct: false, attempted_at: '2026-12-13T11:00:00.000Z' },
    { question_id: 'q1b', selected_option: 'C', is_correct: false, attempted_at: '2026-12-13T12:00:00.000Z' },
  ];
  const item = summarizeTopicPerformance({ topics, subjects, questions, attempts, now }).find((row) => row.topicId === 't1');
  assert.equal(item.total, 3);
  assert.equal(item.uniqueQuestions, 2);
  assert.equal(item.category, 'weak');
});

test('does not inflate adaptive recommendations with identical offline and remote rows', () => {
  const attempt = { user_id: 'student-1', question_id: 'q1', is_correct: false, selected_option: 'A', attempted_at: '2026-12-13T10:00:00.000Z' };
  const result = summarizeTopicPerformance({ topics, subjects, questions, attempts: [attempt, { ...attempt, source: 'local-practice-offline' }], now });
  const crase = result.find((item) => item.topicId === 't1');
  assert.equal(crase.total, 1);
  assert.equal(crase.category, 'reinforce');
});
