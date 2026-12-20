import test from 'node:test';
import assert from 'node:assert/strict';
import { getMissingOptionExplanationKeys, getOptionExplanationEntries } from '../src/lib/option-explanations.js';

 test('returns A-E explanations in stable order', () => {
  const result = getOptionExplanationEntries({ E: ' Explicação E ', A: 'Explicação A', C: 'Explicação C' });
  assert.deepEqual(result.map(({ key }) => key), ['A', 'C', 'E']);
  assert.equal(result[0].explanation, 'Explicação A');
});

test('reports missing alternatives without fabricating explanations', () => {
  assert.deepEqual(getMissingOptionExplanationKeys({ A: 'Justificativa A', C: 'Justificativa C' }), ['B', 'D', 'E']);
  assert.deepEqual(getOptionExplanationEntries(null), []);
});

test('ignores malformed values and empty explanations', () => {
  assert.deepEqual(getOptionExplanationEntries(['not', 'an', 'object']), []);
  assert.deepEqual(getOptionExplanationEntries({ A: '', B: '   ', C: 123, F: 'unknown key' }), []);
  assert.deepEqual(getMissingOptionExplanationKeys(null), ['A', 'B', 'C', 'D', 'E']);
});
