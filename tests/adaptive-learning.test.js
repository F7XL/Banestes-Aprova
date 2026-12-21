import test from 'node:test';
import assert from 'node:assert/strict';
import { splitTopicQuiz } from '../src/lib/study-sequence.js';
import { buildAdaptiveLearningPlan, selectAdaptiveQuestions } from '../src/lib/adaptive-learning.js';

test('splits question banks into disjoint diagnostic, practice and verification pools', () => {
  for (let count = 0; count <= 40; count += 1) {
    const questions = Array.from({ length: count }, (_, id) => ({ id }));
    const parts = splitTopicQuiz(questions);
    const combined = [...parts.diagnostic, ...parts.practice, ...parts.verification];
    assert.equal(combined.length, count);
    assert.equal(new Set(combined.map((item) => item.id)).size, count);
    if (count > 1) assert.ok(parts.practice.length >= 1);
    if (count >= 3) assert.ok(parts.verification.length >= 1);
  }
});

test('keeps one-question topics in diagnosis without repeating the item', () => {
  const only = { id: 'only' };
  assert.deepEqual(splitTopicQuiz([only]), { diagnostic: [only], practice: [], verification: [] });
});

test('reserves at least five and at most ten diagnostic questions for large banks', () => {
  assert.equal(splitTopicQuiz(Array.from({ length: 15 }, (_, id) => id)).diagnostic.length, 5);
  assert.equal(splitTopicQuiz(Array.from({ length: 40 }, (_, id) => id)).diagnostic.length, 10);
});

test('routes low diagnostic performance to foundational theory and easy practice', () => {
  const questions = [{ correct: 0 }, { correct: 1 }, { correct: 2 }];
  const plan = buildAdaptiveLearningPlan({ diagnosticQuestions: questions, diagnosticAnswers: { 0: 1, 1: 0, 2: 1 } });
  assert.equal(plan.profile, 'foundation');
  assert.equal(plan.theoryDepth, 'basic');
  assert.equal(plan.practiceDifficulty, 'easy');
});

test('routes medium performance to consolidation', () => {
  const questions = Array.from({ length: 5 }, () => ({ correct: 0 }));
  const plan = buildAdaptiveLearningPlan({ diagnosticQuestions: questions, diagnosticAnswers: { 0: 0, 1: 0, 2: 1, 3: 1, 4: 0 } });
  assert.equal(plan.profile, 'consolidation');
  assert.equal(plan.practiceDifficulty, 'medium');
});

test('routes strong mastery to advanced practice', () => {
  const questions = Array.from({ length: 5 }, () => ({ correct: 0 }));
  const plan = buildAdaptiveLearningPlan({ diagnosticQuestions: questions, diagnosticAnswers: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }, mastery: { level: 'mastered' } });
  assert.equal(plan.profile, 'advanced');
  assert.equal(plan.practiceDifficulty, 'hard');
});

test('selects closest available difficulty without dropping questions', () => {
  const questions = [{ id: 'hard', difficulty: 'hard' }, { id: 'easy', difficulty: 'easy' }, { id: 'medium', difficulty: 'medium' }];
  const selected = selectAdaptiveQuestions(questions, 'easy');
  assert.deepEqual(selected.map((question) => question.id), ['easy', 'medium', 'hard']);
  assert.equal(selected.length, questions.length);
});

test('uses the topic mastery signal when diagnostic evidence is weak', () => {
  const plan = buildAdaptiveLearningPlan({ mastery: { level: 'weak' } });
  assert.equal(plan.profile, 'foundation');
  assert.equal(plan.accuracy, null);
});
