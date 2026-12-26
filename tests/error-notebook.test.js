import test from 'node:test';
import assert from 'node:assert/strict';
import { buildErrorNotebookEntries, filterErrorNotebookEntries } from '../src/lib/error-notebook.js';

const userId = 'user-a';
const questions = [
  { id: 'q1', topic_id: 't1', prompt: 'Questão de teste?', options: ['A1','B1','C1','D1','E1'], correct_option: 'B', explanation: 'Explicação.' },
  { id: 'q2', topic_id: 't2', prompt: 'Outra questão?', options: ['A2','B2','C2','D2','E2'], correct_option: 'A', explanation: 'Outra explicação.' },
];
const topics = [{ id: 't1', subject_id: 's1', title: 'Português' }, { id: 't2', subject_id: 's2', title: 'Matemática' }];
const subjects = [{ id: 's1', name: 'Língua Portuguesa' }, { id: 's2', name: 'Matemática' }];

test('unifies practice, mock and diagnostic errors while excluding correct answers', () => {
  const entries = buildErrorNotebookEntries({
    userId, questions, topics, subjects,
    attempts: [
      { user_id: userId, question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-01T10:00:00.000Z' },
      { user_id: userId, question_id: 'q2', selected_option: 'A', is_correct: true, attempted_at: '2026-12-01T11:00:00.000Z' },
    ],
    diagnostics: [{ id: 'd1', user_id: userId, question_id: 'q2', selected_option: 'B', is_correct: false, attempted_at: '2026-12-02T10:00:00.000Z' }],
    mockSessions: [{ session_type: 'simulated_exam', ended_at: '2026-12-01T10:00:00.000Z' }],
  });
  assert.equal(entries.length, 2);
  assert.deepEqual(new Set(entries.map((entry) => entry.source)), new Set(['mock', 'diagnostic']));
  assert.equal(entries[0].correctIndex, 0);
  assert.equal(entries[1].correctIndex, 1);
});

test('isolates users and merges duplicate local/remote attempt representations', () => {
  const entries = buildErrorNotebookEntries({
    userId, questions, topics, subjects,
    attempts: [
      { user_id: userId, question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-01T10:00:00.000Z' },
      { user_id: 'user-b', question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-01T10:00:00.000Z' },
      { user_id: userId, question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-01T10:00:00.000Z', source: 'local-practice-offline' },
    ],
  });
  assert.equal(entries.length, 1);
});

test('counts repeated errors and supports subject, source, date and text filters', () => {
  const entries = buildErrorNotebookEntries({
    userId, questions, topics, subjects,
    attempts: [
      { user_id: userId, question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: new Date().toISOString() },
      { user_id: userId, question_id: 'q1', selected_option: 'C', is_correct: false, attempted_at: new Date(Date.now() - 86400000).toISOString() },
    ],
  });
  assert.equal(entries[0].recurrence, 2);
  assert.equal(filterErrorNotebookEntries(entries, { subjectId: 's1', source: 'practice', days: '7', query: 'teste' }).length, 2);
  assert.equal(filterErrorNotebookEntries(entries, { subjectId: 's2' }).length, 0);
});

test('keeps old mock error snapshots visible without inventing retry options', () => {
  const entries = buildErrorNotebookEntries({ userId, legacyMockErrors: [{ question: 'Questão antiga', chosenAnswer: 'x', correctAnswer: 'y', date: '2026-12-01T10:00:00.000Z' }] });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].legacy, true);
  assert.equal(entries[0].retryable, false);
});

test('preserves review source when a review retry is also present in remote attempts', () => {
  const retry = { user_id: userId, question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-03T10:00:00.000Z' };
  const entries = buildErrorNotebookEntries({
    userId, questions, topics, subjects,
    attempts: [retry],
    reviewAttempts: [{ ...retry, id: 'review-1', source: 'review' }],
  });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].source, 'review');
  assert.equal(entries[0].recurrence, 1);
});

test('excludes unanswered questions from the error notebook', () => {
  const entries = buildErrorNotebookEntries({
    userId, questions, topics, subjects,
    attempts: [{ user_id: userId, question_id: 'q1', selected_option: null, is_correct: false, attempted_at: '2026-12-04T10:00:00.000Z' }],
    diagnostics: [{ id: 'd-blank', user_id: userId, question_id: 'q2', selected_option: '', is_correct: false, attempted_at: '2026-12-04T11:00:00.000Z' }],
  });
  assert.equal(entries.length, 0);
});

test('keeps distinct answers to the same question even when timestamps match', () => {
  const timestamp = '2026-12-05T10:00:00.000Z';
  const entries = buildErrorNotebookEntries({
    userId, questions, topics, subjects,
    attempts: [
      { user_id: userId, question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: timestamp },
      { user_id: userId, question_id: 'q1', selected_option: 'C', is_correct: false, attempted_at: timestamp },
    ],
  });
  assert.equal(entries.length, 2);
  assert.equal(entries[0].recurrence, 2);
  assert.equal(entries[1].recurrence, 2);
});

test('filters by difficulty, recurrence and questions not yet retried with a correct answer', () => {
  const entries = buildErrorNotebookEntries({
    userId,
    questions: [
      { ...questions[0], difficulty: 'hard' },
      { ...questions[1], difficulty: 'easy' },
    ],
    topics, subjects,
    attempts: [
      { user_id: userId, question_id: 'q1', selected_option: 'A', is_correct: false, attempted_at: '2026-12-01T10:00:00.000Z' },
      { user_id: userId, question_id: 'q1', selected_option: 'C', is_correct: false, attempted_at: '2026-12-02T10:00:00.000Z' },
      { user_id: userId, question_id: 'q2', selected_option: 'B', is_correct: false, attempted_at: '2026-12-03T10:00:00.000Z' },
      { user_id: userId, question_id: 'q2', selected_option: 'A', is_correct: true, attempted_at: '2026-12-04T10:00:00.000Z' },
    ],
  });
  assert.equal(entries.find((entry) => entry.questionId === 'q1').difficulty, 'hard');
  assert.equal(filterErrorNotebookEntries(entries, { difficulty: 'hard' }).every((entry) => entry.questionId === 'q1'), true);
  assert.equal(filterErrorNotebookEntries(entries, { recurring: true }).length, 2);
  assert.equal(filterErrorNotebookEntries(entries, { pendingSuccess: true }).every((entry) => entry.questionId === 'q1'), true);
  assert.equal(entries.find((entry) => entry.questionId === 'q2').retriedSuccessfully, true);
});
