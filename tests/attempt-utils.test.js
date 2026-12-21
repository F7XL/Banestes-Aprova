import test from 'node:test';
import assert from 'node:assert/strict';
import { hasSelectedOption } from '../src/lib/attempt-utils.js';

test('keeps legacy attempts without selected_option eligible', () => {
  assert.equal(hasSelectedOption({ is_correct: true }), true);
  assert.equal(hasSelectedOption({}), true);
});

test('rejects null, undefined and whitespace-only selected options', () => {
  assert.equal(hasSelectedOption({ selected_option: null }), false);
  assert.equal(hasSelectedOption({ selected_option: undefined }), false);
  assert.equal(hasSelectedOption({ selected_option: '' }), false);
  assert.equal(hasSelectedOption({ selected_option: '   ' }), false);
});

test('accepts non-empty selected options and safely handles nullish attempts', () => {
  assert.equal(hasSelectedOption({ selected_option: 'A' }), true);
  assert.equal(hasSelectedOption({ selected_option: 0 }), true);
  assert.equal(hasSelectedOption(null), true);
  assert.equal(hasSelectedOption(undefined), true);
});
