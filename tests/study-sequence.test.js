import test from 'node:test';
import assert from 'node:assert/strict';
import { splitTopicQuiz } from '../src/lib/study-sequence.js';

test('distribui todas as questões entre prática e verificação após a teoria', () => {
  const questions = Array.from({ length: 5 }, (_, id) => ({ id }));
  const result = splitTopicQuiz(questions);
  assert.deepEqual(result.diagnostic, []);
  assert.deepEqual(result.practice.map(item => item.id), [0, 1, 2, 3]);
  assert.deepEqual(result.verification.map(item => item.id), [4]);
  assert.equal(result.practice.length + result.verification.length, questions.length);
});

test('mantém uma questão de prática mesmo quando o tópico tem apenas uma questão', () => {
  const only = { id: 'only' };
  assert.deepEqual(splitTopicQuiz([only]), { diagnostic: [], practice: [only], verification: [] });
});

test('separa uma rodada de verificação quando há pelo menos duas questões', () => {
  for (let count = 2; count <= 40; count += 1) {
    const questions = Array.from({ length: count }, (_, id) => ({ id }));
    const result = splitTopicQuiz(questions);
    assert.ok(result.practice.length >= 1);
    assert.ok(result.verification.length >= 1);
    assert.equal(result.practice.length + result.verification.length, count);
    assert.deepEqual([...result.practice, ...result.verification], questions);
    assert.equal(new Set([...result.practice, ...result.verification]).size, count);
  }
});

test('mantém a proporção aproximada de 70% para prática em bancos maiores', () => {
  const fifteen = splitTopicQuiz(Array.from({ length: 15 }, (_, id) => id));
  const forty = splitTopicQuiz(Array.from({ length: 40 }, (_, id) => id));
  assert.equal(fifteen.practice.length, 11);
  assert.equal(fifteen.verification.length, 4);
  assert.equal(forty.practice.length, 28);
  assert.equal(forty.verification.length, 12);
});

test('trata listas vazias sem quebrar o fluxo', () => {
  assert.deepEqual(splitTopicQuiz([]), { diagnostic: [], practice: [], verification: [] });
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
