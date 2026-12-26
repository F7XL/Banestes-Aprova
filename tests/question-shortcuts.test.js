import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyQuestionShortcut,
  isModalOpen,
  optionIndexFromKey,
  resolveQuestionShortcut,
  shouldIgnoreShortcutEvent,
  toggleEliminatedOption,
} from '../src/lib/question-shortcuts.js';

test('maps A-E and 1-5 to alternative indexes', () => {
  assert.equal(optionIndexFromKey('A'), 0);
  assert.equal(optionIndexFromKey('e'), 4);
  assert.equal(optionIndexFromKey('1'), 0);
  assert.equal(optionIndexFromKey('5'), 4);
  assert.equal(optionIndexFromKey('Enter'), null);
});

test('selects an alternative on the first key press and strikes it on the second', () => {
  const first = resolveQuestionShortcut({ key: 'B' }, { selectedIndex: null });
  assert.deepEqual(first, { type: 'select', optionIndex: 1 });
  const selected = applyQuestionShortcut(first, { selectedIndex: null, eliminated: [] });
  assert.equal(selected.selectedIndex, 1);

  const second = resolveQuestionShortcut({ key: 'b' }, { selectedIndex: 1, lastOptionKey: 'b' });
  assert.deepEqual(second, { type: 'toggle-eliminate', optionIndex: 1 });
  const struck = applyQuestionShortcut(second, selected);
  assert.deepEqual(struck.eliminated, [1]);
  assert.equal(struck.selectedIndex, null);

  const third = resolveQuestionShortcut({ key: '2' }, { selectedIndex: null });
  const unstruck = applyQuestionShortcut(
    resolveQuestionShortcut({ key: '2' }, { selectedIndex: 1, lastOptionKey: '2' }),
    applyQuestionShortcut(third, { selectedIndex: null, eliminated: [1] }),
  );
  assert.deepEqual(toggleEliminatedOption([1], 1), []);
  assert.equal(unstruck.changed, true);
});

test('confirms with Enter and navigates with arrow keys', () => {
  assert.deepEqual(resolveQuestionShortcut({ key: 'Enter' }, { locked: false }), { type: 'confirm' });
  assert.deepEqual(resolveQuestionShortcut({ key: 'Enter' }, { locked: true }), { type: 'none' });
  assert.deepEqual(resolveQuestionShortcut({ key: 'ArrowLeft' }), { type: 'prev' });
  assert.deepEqual(resolveQuestionShortcut({ key: 'ArrowRight' }), { type: 'next' });
});

test('ignores shortcuts while typing or when a modal dialog is open', () => {
  const textInput = { tagName: 'INPUT', type: 'text', closest: () => textInput };
  const radio = { tagName: 'INPUT', type: 'radio', closest: () => radio };
  assert.equal(shouldIgnoreShortcutEvent({ target: textInput }), true);
  assert.equal(shouldIgnoreShortcutEvent({ target: { tagName: 'TEXTAREA', closest: () => null } }), true);
  assert.equal(shouldIgnoreShortcutEvent({ target: { tagName: 'SELECT', closest: () => null } }), true);
  assert.equal(shouldIgnoreShortcutEvent({ target: radio }), false);
  assert.equal(shouldIgnoreShortcutEvent({ key: 'Enter', target: { tagName: 'BUTTON', closest: () => null } }), true);

  const modalRoot = { querySelector: (selector) => selector.includes('aria-modal') ? { id: 'dialog' } : null };
  assert.equal(isModalOpen(modalRoot), true);
  assert.equal(shouldIgnoreShortcutEvent({ target: radio }, modalRoot), true);
  assert.equal(shouldIgnoreShortcutEvent({ target: radio, metaKey: true }), true);
});
