import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createQuestionTimingState,
  updateQuestionVisibility,
  pauseQuestionTimers,
  resumeQuestionTimers,
  finalizeQuestionTimings,
} from '../src/lib/mock-exam-timing.js';

test('accumulates visible time across multiple visits', () => {
  let state = createQuestionTimingState();
  state = updateQuestionVisibility(state, 2, true, 100);
  state = updateQuestionVisibility(state, 2, false, 1100);
  state = updateQuestionVisibility(state, 2, true, 2000);
  state = updateQuestionVisibility(state, 2, false, 3500);
  assert.equal(state.elapsedMsByIndex[2], 2500);
});

test('pauses while page is hidden and resumes only visible questions', () => {
  let state = createQuestionTimingState();
  state = updateQuestionVisibility(state, 0, true, 100);
  state = updateQuestionVisibility(state, 1, true, 200);
  state = pauseQuestionTimers(state, 1000);
  assert.deepEqual(state.elapsedMsByIndex, { 0: 900, 1: 800 });
  state = resumeQuestionTimers(state, new Set([1]), 5000);
  state = pauseQuestionTimers(state, 6000);
  assert.deepEqual(state.elapsedMsByIndex, { 0: 900, 1: 1800 });
});

test('restores accumulated time without stale active clocks', () => {
  const state = createQuestionTimingState({ 0: 2500, invalid: 10, 1: -5 });
  assert.deepEqual(state.elapsedMsByIndex, { 0: 2500 });
  assert.deepEqual(state.activeSinceByIndex, {});
});

test('finalizes visible question timings and computes the average', () => {
  let state = createQuestionTimingState();
  state = updateQuestionVisibility(state, 0, true, 0);
  state = updateQuestionVisibility(state, 1, true, 0);
  const result = finalizeQuestionTimings(state, 2000, [
    { id: 'q1', subjectName: 'Português', topicTitle: 'Crase' },
    { id: 'q2', subjectName: 'Bancários', topicTitle: 'Pix' },
  ]);
  assert.equal(result.questionTimings[0].seconds, 2);
  assert.equal(result.questionTimings[1].seconds, 2);
  assert.equal(result.averageSecondsPerQuestion, 2);
  assert.equal(result.questionTimings[0].answered, false);
  assert.equal(result.totalSeconds, 4);
});

test('does not invent an average when no question was observed', () => {
  const result = finalizeQuestionTimings(createQuestionTimingState(), 100, [{ id: 'q1' }], {});
  assert.equal(result.averageSecondsPerQuestion, null);
  assert.equal(result.timedQuestionCount, 0);
  assert.equal(result.questionTimings[0].answered, false);
});

test('does not restart question timers during hidden-tab checkpoints', () => {
  let state = createQuestionTimingState();
  state = updateQuestionVisibility(state, 3, true, 100);
  state = pauseQuestionTimers(state, 500);
  state = resumeQuestionTimers(state, new Set(), 5000);
  state = pauseQuestionTimers(state, 9000);
  assert.deepEqual(state.elapsedMsByIndex, { 3: 400 });
  assert.deepEqual(state.activeSinceByIndex, {});
});
