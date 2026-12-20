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

test('limita o diagnóstico a cinco a dez questões quando há itens suficientes', () => {
  const fifteen = splitTopicQuiz(Array.from({ length: 15 }, (_, id) => id));
  const forty = splitTopicQuiz(Array.from({ length: 40 }, (_, id) => id));
  assert.equal(fifteen.diagnostic.length, 5);
  assert.equal(forty.diagnostic.length, 10);
  assert.deepEqual(fifteen.practice.map(item => item.id), Array.from({ length: 10 }, (_, id) => id + 5));
  assert.equal(new Set([...forty.diagnostic, ...forty.practice]).size, 40);
});

test('trata listas vazias e um único item sem quebrar o fluxo', () => {
  assert.deepEqual(splitTopicQuiz([]), { diagnostic: [], practice: [] });
  const only = { id: 'only' };
  assert.deepEqual(splitTopicQuiz([only]), { diagnostic: [only], practice: [only] });
});
