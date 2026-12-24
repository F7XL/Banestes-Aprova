import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXAM_BLUEPRINT,
  buildMockExam,
  validateExamComposition,
  calculateSubjectBreakdown,
  calculateTopicBreakdown,
  formatExamTime,
  remainingExamSeconds,
  buildQuestionAttemptRows,
} from '../src/lib/mock-exam.js';

const subjects = EXAM_BLUEPRINT.map((item, index) => ({
  id: `subject-${index}`,
  name: item.name,
  exam_block: item.block,
  weight: item.weight,
}));
const topics = subjects.flatMap((subject, index) =>
  Array.from({ length: 4 }, (_, topicIndex) => ({
    id: `topic-${index}-${topicIndex}`,
    subject_id: subject.id,
    title: `Tópico ${topicIndex}`,
    is_published: true,
  }))
);
const questions = topics.flatMap((topic, index) =>
  Array.from({ length: 4 }, (_, questionIndex) => ({
    id: `00000000-0000-4000-8000-${String(index * 4 + questionIndex + 1).padStart(12, '0')}`,
    topic_id: topic.id,
    prompt: `Questão ${index}-${questionIndex}`,
    options: ['A', 'B', 'C', 'D', 'E'],
    correct_option: 'A',
    explanation: 'Explicação da questão.',
    option_explanations: {
      A: 'Correta. Justificativa A.',
      B: 'Incorreta. Justificativa B.',
      C: 'Incorreta. Justificativa C.',
      D: 'Incorreta. Justificativa D.',
      E: 'Incorreta. Justificativa E.',
    },
    difficulty: 'medium',
  }))
);

test('builds the exact 70-question blueprint with correct blocks and weights', () => {
  const result = buildMockExam({ subjects, topics, topicQuestions: questions, getQuiz: () => [], random: () => 0.37 });
  assert.equal(result.error, null);
  assert.equal(result.questions.length, 70);
  assert.equal(validateExamComposition(result.questions).valid, true);
  assert.equal(result.questions.filter((q) => q.examBlock === 'general').length, 30);
  assert.equal(result.questions.filter((q) => q.examBlock === 'specific').length, 40);
  assert.equal(result.questions.reduce((sum, q) => sum + q.weight, 0), 110);
  assert.deepEqual(result.questions[0].optionExplanations, {
    A: 'Correta. Justificativa A.',
    B: 'Incorreta. Justificativa B.',
    C: 'Incorreta. Justificativa C.',
    D: 'Incorreta. Justificativa D.',
    E: 'Incorreta. Justificativa E.',
  });
  assert.ok(result.questions.every((question) => question.optionExplanations?.A && question.optionExplanations?.B && question.optionExplanations?.C && question.optionExplanations?.D && question.optionExplanations?.E));
  for (const spec of EXAM_BLUEPRINT) {
    assert.equal(result.questions.filter((q) => q.subjectName === spec.name).length, spec.count);
  }
});

test('rejects missing subjects, incorrect weights and insufficient question pools', () => {
  assert.match(buildMockExam({ subjects: [], topics, topicQuestions: questions, getQuiz: () => [] }).error, /Disciplina não encontrada/);
  const wrong = subjects.map((s) => s.name === EXAM_BLUEPRINT[0].name ? { ...s, weight: 2 } : s);
  assert.match(buildMockExam({ subjects: wrong, topics, topicQuestions: questions, getQuiz: () => [] }).error, /bloco\/peso/);
  const limited = questions.filter((q) => q.topic_id !== 'topic-0-0' && q.topic_id !== 'topic-0-1' && q.topic_id !== 'topic-0-2' && q.topic_id !== 'topic-0-3');
  assert.match(buildMockExam({ subjects, topics, topicQuestions: limited, getQuiz: () => [] }).error, /Questões insuficientes/);
});

test('rejects local fallback questions from the official exam', () => {
  const withoutPortuguese = questions.filter((question) =>
    question.topic_id !== 'topic-0-0' &&
    question.topic_id !== 'topic-0-1' &&
    question.topic_id !== 'topic-0-2' &&
    question.topic_id !== 'topic-0-3'
  );
  const result = buildMockExam({
    subjects,
    topics,
    topicQuestions: withoutPortuguese,
    getQuiz: () => Array.from({ length: 4 }, (_, index) => ({
      text: `Questão local de fallback ${index + 1}`,
      options: ['A', 'B', 'C', 'D', 'E'],
      correct: 0,
    })),
    random: () => 0.37,
  });
  assert.equal(result.questions.length, 0);
  assert.match(result.error, /simulado oficial exige questões cadastradas no banco/);
});

test('calculates subject performance using answered questions as the accuracy denominator', () => {
  const exam = EXAM_BLUEPRINT.flatMap((spec) => Array.from({ length: spec.count }, () => ({
    subjectName: spec.name, correct: 0, weight: spec.weight,
  })));
  const answers = Object.fromEntries(exam.map((_, i) => [i, 0]));
  answers[0] = 1;
  const rows = calculateSubjectBreakdown(exam, answers);
  assert.equal(rows[0].total, 10);
  assert.equal(rows[0].answered, 10);
  assert.equal(rows[0].correct, 9);
  assert.equal(rows[0].incorrect, 1);
  assert.equal(rows[0].unanswered, 0);
  assert.equal(rows[0].accuracy, 90);
  assert.equal(rows[4].maxWeight, 30);
});

test('subject and topic performance use identical counts and answered-only accuracy', () => {
  const exam = EXAM_BLUEPRINT.flatMap((spec) => Array.from({ length: spec.count }, (_, index) => ({
    subjectName: spec.name,
    topicTitle: index < 5 ? 'Fundamentos' : 'Aplicações',
    correct: 0,
    weight: spec.weight,
  })));
  const answers = {};
  // First subject: 3 correct, 2 incorrect and 5 unanswered.
  answers[0] = 0;
  answers[1] = 0;
  answers[2] = 0;
  answers[3] = 1;
  answers[4] = 1;

  const subjectsRows = calculateSubjectBreakdown(exam, answers);
  const topicsRows = calculateTopicBreakdown(exam, answers);
  const subject = subjectsRows[0];
  const topic = topicsRows.find((row) => row.subject === subject.subject && row.topic === 'Fundamentos');

  assert.deepEqual(
    { answered: subject.answered, correct: subject.correct, incorrect: subject.incorrect, unanswered: subject.unanswered, accuracy: subject.accuracy },
    { answered: 5, correct: 3, incorrect: 2, unanswered: 5, accuracy: 60 },
  );
  assert.deepEqual(
    { answered: topic.answered, correct: topic.correct, incorrect: topic.incorrect, unanswered: topic.unanswered, accuracy: topic.accuracy },
    { answered: 5, correct: 3, incorrect: 2, unanswered: 0, accuracy: 60 },
  );
  assert.equal(subject.accuracy, topic.accuracy);
});

test('subject and topic accuracy are null when every question is unanswered', () => {
  const exam = [{ subjectName: EXAM_BLUEPRINT[0].name, topicTitle: 'Interpretação', correct: 0, weight: 1 }];
  const subject = calculateSubjectBreakdown(exam, {})[0];
  const topic = calculateTopicBreakdown(exam, {})[0];
  assert.equal(subject.answered, 0);
  assert.equal(subject.correct, 0);
  assert.equal(subject.incorrect, 0);
  assert.equal(subject.unanswered, 1);
  assert.equal(subject.accuracy, null);
  assert.equal(topic.accuracy, null);
});

test('formats and calculates the four-hour countdown safely', () => {
  assert.equal(formatExamTime(14400), '04:00:00');
  assert.equal(formatExamTime(65), '00:01:05');
  assert.equal(formatExamTime(-1), '00:00:00');
  assert.equal(remainingExamSeconds('2026-12-14T10:00:00.000Z', Date.parse('2026-12-14T10:30:00.000Z')), 12600);
  assert.equal(remainingExamSeconds('invalid', 0), 14400);
});

test('persists attempts only for database UUID question IDs and records unanswered questions', () => {
  const rows = buildQuestionAttemptRows([
    { id: '00000000-0000-4000-8000-000000000001', correct: 2 },
    { id: 'generated-id', correct: 0 },
  ], { 0: 2 }, 'user-id', '2026-12-14T10:00:00.000Z');
  assert.equal(rows.length, 1);
  assert.deepEqual(rows[0], {
    user_id: 'user-id',
    question_id: '00000000-0000-4000-8000-000000000001',
    selected_option: 'C',
    is_correct: true,
    time_spent_seconds: 0,
    attempted_at: '2026-12-14T10:00:00.000Z',
  });
  const unanswered = buildQuestionAttemptRows([
    { id: '00000000-0000-4000-8000-000000000002', correct: 1 },
  ], {}, 'user-id', '2026-12-14T10:00:00.000Z');
  assert.equal(unanswered[0].selected_option, null);
  assert.equal(unanswered[0].is_correct, false);
});

import { buildMockErrorEntries } from '../src/lib/study-utils.js';

test('does not classify unanswered questions as errors in the mock error notebook', () => {
  const exam = [
    { text: 'Respondida incorretamente', options: ['A','B','C','D','E'], correct: 1, topicTitle: 'Tópico', subjectName: 'Português' },
    { text: 'Em branco', options: ['A','B','C','D','E'], correct: 0, topicTitle: 'Tópico', subjectName: 'Português' },
  ];
  const errors = buildMockErrorEntries(exam, { 0: 2 }, '2026-12-20T10:00:00.000Z');
  assert.equal(errors.length, 1);
  assert.equal(errors[0].question, 'Respondida incorretamente');
  assert.equal(errors[0].chosenAnswer, 'C');
});


test('calculates topic performance while separating wrong and unanswered questions', () => {
  const exam = [
    { subjectName: 'Português', topicTitle: 'Crase', correct: 1 },
    { subjectName: 'Português', topicTitle: 'Crase', correct: 0 },
    { subjectName: 'Português', topicTitle: 'Crase', correct: 2 },
    { subjectName: 'Bancários', topicTitle: 'Pix', correct: 3 },
  ];
  const rows = calculateTopicBreakdown(exam, { 0: 1, 1: 2, 3: 0 });
  const crase = rows.find((row) => row.topic === 'Crase');
  const pix = rows.find((row) => row.topic === 'Pix');
  assert.deepEqual(
    { total: crase.total, answered: crase.answered, correct: crase.correct, incorrect: crase.incorrect, unanswered: crase.unanswered, accuracy: crase.accuracy },
    { total: 3, answered: 2, correct: 1, incorrect: 1, unanswered: 1, accuracy: 50 },
  );
  assert.equal(pix.accuracy, 0);
  assert.equal(pix.unanswered, 0);
});

test('returns null accuracy when all questions in a topic are unanswered', () => {
  const rows = calculateTopicBreakdown([
    { subjectName: 'Português', topicTitle: 'Interpretação', correct: 0 },
  ], {});
  assert.equal(rows[0].accuracy, null);
  assert.equal(rows[0].incorrect, 0);
  assert.equal(rows[0].unanswered, 1);
});

test('persists measured per-question time on existing attempt rows', () => {
  const rows = buildQuestionAttemptRows([
    { id: '00000000-0000-4000-8000-000000000003', correct: 1 },
  ], { 0: 0 }, 'user-id', '2026-12-14T10:00:00.000Z', [{ index: 0, seconds: 37 }]);
  assert.equal(rows[0].time_spent_seconds, 37);
});
