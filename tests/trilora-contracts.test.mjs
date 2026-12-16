import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanText, validateSourceUrl, validateResearchRequest, validatePipelineAction,
  validateGeneratedQuestion, sanitizeExternalSource,
} from '../src/lib/trilora-contracts.js';

test('text sanitizer strips control characters and caps length', () => {
  assert.equal(cleanText('a\u0000b', 2), 'ab');
  assert.equal(cleanText('x'.repeat(20), 5), 'xxxxx');
});

test('source URL validation permits HTTPS public hosts only', () => {
  assert.equal(validateSourceUrl('https://example.org/a#fragment'), 'https://example.org/a');
  for (const url of ['http://example.org', 'https://localhost/a', 'https://127.0.0.1', 'https://10.0.0.1', 'https://[::1]/']) {
    assert.equal(validateSourceUrl(url), null, url);
  }
});

test('research request requires bounded query and explicit kind', () => {
  assert.equal(validateResearchRequest({ query: ' BANESTES ', kind: 'edital' }).ok, true);
  assert.equal(validateResearchRequest({ query: 'x', kind: 'edital' }).ok, false);
  assert.equal(validateResearchRequest({ query: 'BANESTES', kind: 'unknown' }).ok, false);
});

test('pipeline action validates stage and idempotency key', () => {
  assert.equal(validatePipelineAction({ stage: 'gerar_aula', idempotencyKey: 'run-123456' }).ok, true);
  assert.equal(validatePipelineAction({ stage: null, idempotencyKey: 'short' }).ok, false);
});

test('generated question requires A-E and justification for every alternative', () => {
  const question = {
    statement: 'Enunciado',
    alternatives: ['A','B','C','D','E'].map((key) => ({ key, text: 'Alternativa ' + key })),
    correctAnswer: 'C',
    justifications: Object.fromEntries(['A','B','C','D','E'].map((key) => [key, 'Justificativa ' + key])),
    sourceIds: [],
  };
  assert.equal(validateGeneratedQuestion(question).ok, true);
  assert.equal(validateGeneratedQuestion({ ...question, alternatives: question.alternatives.slice(0, 4) }).ok, false);
  assert.equal(validateGeneratedQuestion({ ...question, justifications: { C: 'Somente uma' } }).ok, false);
});

test('external source sanitizer marks content untrusted', () => {
  const source = sanitizeExternalSource({ url: 'https://example.org', title: '<script>alert(1)</script> Edital', content: 'texto' });
  assert.equal(source.trust, 'untrusted_external_content');
  assert.equal(source.url, 'https://example.org/');
});
