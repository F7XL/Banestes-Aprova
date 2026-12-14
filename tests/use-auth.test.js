import test from 'node:test';
import assert from 'node:assert/strict';
import { canApplyInitialSession } from '../src/hooks/useAuth.js';

test('initial session lookup applies while the effect is active and no auth event has arrived', () => {
  assert.equal(canApplyInitialSession(true, false), true);
});

test('initial session lookup cannot overwrite a newer auth event', () => {
  assert.equal(canApplyInitialSession(true, true), false);
});

test('initial session lookup is ignored after unmount', () => {
  assert.equal(canApplyInitialSession(false, false), false);
  assert.equal(canApplyInitialSession(false, true), false);
});
