import test from 'node:test';
import assert from 'node:assert/strict';
import { splitTopicQuiz } from '../src/lib/study-sequence.js';

test('separa questões em diagnóstico e prática final sem perder itens', () => {
  const questions = Array.from({ length: 5 }, (_, id) => ({ id }));
  const result = splitTopicQuiz(questions);
  assert.deepEqual(result.diagnostic.map(item => item.id), [0, 1, 2]);
  assert.deepEqual(result.practice.map(item => item.id), [3, 4]);
  assert.equal(result.diagnostic.length + result.practice.length, questions.length);
});

test('mantém ao menos uma questão em cada etapa quando há duas ou mais', () => {
  for (let count = 2; count <= 8; count += 1) {
    const result = splitTopicQuiz(Array.from({ length: count }, (_, id) => id));
    assert.ok(result.diagnostic.length >= 1);
    assert.ok(result.practice.length >= 1);
    assert.equal(result.diagnostic.length + result.practice.length, count);
  }
});

test('trata listas vazias e um único item sem quebrar o fluxo', () => {
  assert.deepEqual(splitTopicQuiz([]), { diagnostic: [], practice: [] });
  const only = { id: 'only' };
  assert.deepEqual(splitTopicQuiz([only]), { diagnostic: [only], practice: [only] });
});
