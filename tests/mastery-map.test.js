import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMasteryMap } from '../src/lib/mastery-map.js';

const now = Date.parse('2026-12-20T12:00:00.000Z');
const subjects = [{ id: 's1', name: 'Português' }, { id: 's2', name: 'Bancários' }];
const topics = [
  { id: 't1', subject_id: 's1', title: 'Crase' },
  { id: 't2', subject_id: 's1', title: 'Concordância' },
  { id: 't3', subject_id: 's2', title: 'Pix' },
  { id: 't4', subject_id: 's2', title: 'Crédito' },
];
const questions = Array.from({ length: 24 }, (_, i) => ({
  id: 'q' + i, topic_id: i < 10 ? 't1' : i < 14 ? 't2' : i < 19 ? 't3' : 't4',
  difficulty: i % 3 === 0 ? 'hard' : i % 3 === 1 ? 'medium' : 'easy',
}));

function attemptsFor(topicId, startIndex, count, correctCount, dayOffsets = []) {
  const topicQuestions = questions.filter((question) => question.topic_id === topicId);
  return Array.from({ length: count }, (_, index) => ({
    question_id: topicQuestions[index % topicQuestions.length].id,
    is_correct: index < correctCount,
    selected_option: 'A',
    attempted_at: new Date(now - (dayOffsets[index] ?? index) * 86400000).toISOString(),
  }));
}

test('does not label a high one-off score as mastery', () => {
  const result = buildMasteryMap({
    subjects, topics, questions,
    attempts: attemptsFor('t1', 0, 2, 2),
    now,
  });
  const crase = result.topics.find((topic) => topic.topicId === 't1');
  assert.equal(crase.level, 'insufficient');
  assert.equal(crase.confidence, 'low');
});

test('requires both a minimum sample and question variety to classify mastery', () => {
  const rows = Array.from({ length: 12 }, (_, index) => ({
    question_id: 'q0', is_correct: true, selected_option: 'A',
    attempted_at: new Date(now - index * 86400000).toISOString(),
  }));
  const result = buildMasteryMap({ subjects, topics, questions, attempts: rows, now });
  assert.notEqual(result.topics.find((topic) => topic.topicId === 't1').level, 'mastered');
});

test('classifies consistently strong performance across different questions as mastered', () => {
  const rows = attemptsFor('t1', 0, 10, 9);
  const result = buildMasteryMap({ subjects, topics, questions, attempts: rows, now });
  const crase = result.topics.find((topic) => topic.topicId === 't1');
  assert.equal(crase.level, 'mastered');
  assert.equal(crase.confidence, 'high');
  assert.equal(crase.uniqueQuestions, 10);
});

test('classifies persistent low performance as needing reinforcement', () => {
  const result = buildMasteryMap({ subjects, topics, questions, attempts: attemptsFor('t2', 0, 5, 1), now });
  assert.equal(result.topics.find((topic) => topic.topicId === 't2').level, 'weak');
});

test('uses topic ids for local questions and excludes unanswered, invalid and future attempts', () => {
  const result = buildMasteryMap({
    subjects, topics, questions: [],
    attempts: [
      { topic_id: 't3', question_id: 'local-a', selected_option: 'A', is_correct: true, attempted_at: new Date(now - 86400000).toISOString() },
      { topic_id: 't3', question_id: 'local-b', selected_option: null, is_correct: false, attempted_at: new Date(now - 86400000).toISOString() },
      { topic_id: 't3', question_id: 'local-c', selected_option: 'B', is_correct: false, attempted_at: 'not-a-date' },
      { topic_id: 't3', question_id: 'local-d', selected_option: 'C', is_correct: false, attempted_at: new Date(now + 86400000).toISOString() },
    ],
    now,
  });
  const pix = result.topics.find((topic) => topic.topicId === 't3');
  assert.equal(pix.total, 1);
  assert.equal(pix.accuracy, 100);
  assert.equal(pix.level, 'insufficient');
});

test('applies a higher weight to difficult questions and builds subject coverage', () => {
  const rows = [
    { question_id: 'q0', selected_option: 'A', is_correct: false, attempted_at: new Date(now - 86400000).toISOString() },
    { question_id: 'q1', selected_option: 'B', is_correct: true, attempted_at: new Date(now - 86400000).toISOString() },
  ];
  const result = buildMasteryMap({ subjects, topics, questions, attempts: rows, now });
  const crase = result.topics.find((topic) => topic.topicId === 't1');
  assert.ok(crase.weightedAccuracy < crase.accuracy);
  assert.equal(result.subjects.find((subject) => subject.subjectId === 's1').practicedTopics, 1);
  assert.equal(result.subjects.find((subject) => subject.subjectId === 's1').topicCount, 2);
});

test('ignores attempts outside the analysis window', () => {
  const result = buildMasteryMap({
    subjects, topics, questions,
    attempts: [{ question_id: 'q0', selected_option: 'A', is_correct: false, attempted_at: new Date(now - 181 * 86400000).toISOString() }],
    now,
  });
  assert.equal(result.topics.find((topic) => topic.topicId === 't1').total, 0);
  assert.equal(result.counts.insufficient, 4);
});

test('handles missing collections safely', () => {
  const result = buildMasteryMap({ topics: null, subjects: null, questions: null, attempts: null, now });
  assert.equal(result.totalTopics, 0);
  assert.equal(result.topics.length, 0);
});

test('does not declare mastery without a minimum of recent responses', () => {
  const rows = attemptsFor('t1', 0, 10, 10, Array.from({ length: 10 }, (_, index) => 40 + index));
  const result = buildMasteryMap({ subjects, topics, questions, attempts: rows, now });
  assert.notEqual(result.topics.find((topic) => topic.topicId === 't1').level, 'mastered');
});

test('deduplicates an offline attempt after it is synchronized', () => {
  const attempt = {
    user_id: 'student-1', question_id: 'q0', selected_option: 'A',
    is_correct: true, attempted_at: '2026-12-19T10:00:00.000Z',
  };
  const result = buildMasteryMap({
    subjects, topics, questions,
    attempts: [attempt, { ...attempt, source: 'local-practice-offline', id: 'offline-1' }],
    now,
  });
  const crase = result.topics.find((topic) => topic.topicId === 't1');
  assert.equal(crase.total, 1);
  assert.equal(crase.uniqueQuestions, 1);
});

test('distinguishes started practice from enough evidence to evaluate a topic', () => {
  const result = buildMasteryMap({
    subjects, topics, questions,
    attempts: attemptsFor('t1', 0, 2, 1),
    now,
  });
  const portuguese = result.subjects.find((subject) => subject.subjectId === 's1');
  assert.equal(portuguese.practicedTopics, 1);
  assert.equal(portuguese.evaluatedTopics, 0);
  assert.equal(result.practicedTopics, 1);
  assert.equal(result.evaluatedTopics, 0);
  assert.equal(result.counts.insufficient, 4);
});

test('counts identical local and persisted answers once in the mastery map', () => {
  const attempt = { user_id: 'student-1', question_id: 'q0', topic_id: 't1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-19T10:00:00.000Z' };
  const result = buildMasteryMap({
    topics, subjects, questions,
    attempts: [attempt, { ...attempt, source: 'review-offline' }],
    now,
  });
  assert.equal(result.topics.find((topic) => topic.topicId === 't1').total, 1);
  assert.equal(result.topics.find((topic) => topic.topicId === 't1').errors, 1);
});
