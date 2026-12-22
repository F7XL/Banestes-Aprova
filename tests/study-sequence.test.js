import test from 'node:test';
import assert from 'node:assert/strict';
import { splitTopicQuiz } from '../src/lib/study-sequence.js';

test('separa questões em diagnóstico e prática final sem perder itens', () => {
  const questions = Array.from({ length: 5 }, (_, id) => ({ id }));
  const result = splitTopicQuiz(questions);
  assert.deepEqual(result.diagnostic.map(item => item.id), [0, 1]);
  assert.deepEqual(result.practice.map(item => item.id), [2, 3]);
  assert.deepEqual(result.verification.map(item => item.id), [4]);
  assert.equal(result.diagnostic.length + result.practice.length + result.verification.length, questions.length);
});

test('mantém ao menos uma questão em cada etapa quando há duas ou mais', () => {
  for (let count = 2; count <= 8; count += 1) {
    const result = splitTopicQuiz(Array.from({ length: count }, (_, id) => id));
    assert.ok(result.diagnostic.length >= 1);
    assert.ok(result.practice.length >= 1);
    assert.equal(result.diagnostic.length + result.practice.length + result.verification.length, count);
  }
});

test('limita o diagnóstico a cinco a dez questões quando há itens suficientes', () => {
  const fifteen = splitTopicQuiz(Array.from({ length: 15 }, (_, id) => id));
  const forty = splitTopicQuiz(Array.from({ length: 40 }, (_, id) => id));
  assert.equal(fifteen.diagnostic.length, 5);
  assert.equal(forty.diagnostic.length, 10);
  assert.equal(fifteen.practice.length, 5);
  assert.equal(fifteen.verification.length, 5);
  assert.equal(new Set([...forty.diagnostic, ...forty.practice, ...forty.verification]).size, 40);
});

test('trata listas vazias e um único item sem quebrar o fluxo', () => {
  assert.deepEqual(splitTopicQuiz([]), { diagnostic: [], practice: [], verification: [] });
  const only = { id: 'only' };
  assert.deepEqual(splitTopicQuiz([only]), { diagnostic: [only], practice: [], verification: [] });
});


test('inicia cada tópico pela teoria e migra etapas antigas sem pular conteúdo', async () => {
  const { normalizeTopicStudyStage } = await import('../src/lib/study-sequence.js');
  assert.equal(normalizeTopicStudyStage(undefined), 'theory');
  assert.equal(normalizeTopicStudyStage(null), 'theory');
  assert.equal(normalizeTopicStudyStage('diagnostic'), 'theory');
  assert.equal(normalizeTopicStudyStage('final'), 'practice');
  assert.equal(normalizeTopicStudyStage('practice'), 'practice');
  assert.equal(normalizeTopicStudyStage('verification'), 'verification');
  assert.equal(normalizeTopicStudyStage('review'), 'review');
  assert.equal(normalizeTopicStudyStage('complete'), 'complete');
  assert.equal(normalizeTopicStudyStage('unknown-stage'), 'theory');
});
