import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeTopicQuizAnswers,
  normalizeTopicQuizResults,
} from '../src/lib/topic-quiz-state.js';

test('preserva respostas válidas de diagnóstico e prática final', () => {
  const state = {
    'topic-1:diagnostic': { 0: 2, 1: 4 },
    'topic-1:final': { 0: 1 },
  };

  assert.deepEqual(normalizeTopicQuizAnswers(state), state);
});

test('descarta respostas inválidas sem perder as válidas', () => {
  assert.deepEqual(
    normalizeTopicQuizAnswers({
      'topic-1:diagnostic': { 0: 2, 1: -1, 2: 5, 3: 'A', 4: null },
      invalid: null,
      malformed: [],
    }),
    { 'topic-1:diagnostic': { 0: 2 } },
  );
});

test('normaliza resultados e ignora dados corrompidos', () => {
  assert.deepEqual(
    normalizeTopicQuizResults({
      'topic-1:diagnostic': { score: 3, extra: true },
      'topic-1:final': { score: 0 },
      invalid: { score: -1 },
      malformed: { score: '2' },
      empty: null,
    }),
    {
      'topic-1:diagnostic': { score: 3 },
      'topic-1:final': { score: 0 },
    },
  );
});

test('retorna objetos vazios para formatos inesperados', () => {
  assert.deepEqual(normalizeTopicQuizAnswers(null), {});
  assert.deepEqual(normalizeTopicQuizAnswers([]), {});
  assert.deepEqual(normalizeTopicQuizResults('invalid'), {});
  assert.deepEqual(normalizeTopicQuizResults([]), {});
});
