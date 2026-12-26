import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMockQuestionNavigation, summarizeMockQuestionNavigation } from '../src/lib/mock-exam-navigation.js';

test('builds accessible question navigation states without treating invalid answers as answered', () => {
  const items = buildMockQuestionNavigation([
    { id: 'q1', subjectName: 'Português' },
    { id: 'q2', subjectName: 'Bancários' },
    { id: 'q3', subjectName: 'Matemática' },
  ], { 0: 2, 1: null, 2: 9 }, 1);
  assert.deepEqual(items.map(({ status }) => status), ['answered', 'current', 'unanswered']);
  assert.equal(items[0].ariaLabel, 'Questão 1, respondida');
  assert.equal(items[1].ariaLabel, 'Questão 2, em branco, atual');
  assert.equal(items[2].ariaLabel, 'Questão 3, em branco');
});

test('summarizes progress safely for complete, partial and empty exams', () => {
  const items = buildMockQuestionNavigation([{ id: 'q1' }, { id: 'q2' }, { id: 'q3' }], { 0: 0, 1: 4 });
  assert.deepEqual(summarizeMockQuestionNavigation(items), { total: 3, answered: 2, unanswered: 1, reviewLater: 0, markedConfidence: 0, progress: 67 });
  assert.deepEqual(summarizeMockQuestionNavigation([]), { total: 0, answered: 0, unanswered: 0, reviewLater: 0, markedConfidence: 0, progress: 0 });
});
