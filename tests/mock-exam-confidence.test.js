import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyMockConfidenceInsight,
  getMockConfidenceInsightLabel,
  normalizeMockConfidenceMap,
  normalizeMockReviewFlags,
  readMockDraftMarks,
  summarizeMockConfidence,
} from '../src/lib/mock-exam-confidence.js';
import { buildMockQuestionNavigation, summarizeMockQuestionNavigation } from '../src/lib/mock-exam-navigation.js';

test('normalizes confidence and review-later marks from a local mock draft', () => {
  assert.deepEqual(normalizeMockConfidenceMap({ 0: 'certeza', 1: 'chute', 2: 'talvez', x: 'duvida' }), { 0: 'certeza', 1: 'chute' });
  assert.deepEqual(normalizeMockReviewFlags({ 0: true, 1: false, 2: 'yes', 3: true }), { 0: true, 3: true });
  assert.deepEqual(readMockDraftMarks({ confidence: { 4: 'duvida' }, reviewFlags: { 4: true } }), {
    confidence: { 4: 'duvida' },
    reviewFlags: { 4: true },
  });
});

test('classifies lucky guesses and confident misses without mixing unanswered items', () => {
  assert.equal(classifyMockConfidenceInsight({ answered: true, correct: true, confidence: 'chute' }), 'lucky-guess');
  assert.equal(classifyMockConfidenceInsight({ answered: true, correct: false, confidence: 'certeza' }), 'confident-miss');
  assert.equal(classifyMockConfidenceInsight({ answered: true, correct: true, confidence: 'certeza' }), null);
  assert.equal(classifyMockConfidenceInsight({ answered: false, correct: false, confidence: 'chute' }), null);
  assert.equal(getMockConfidenceInsightLabel('lucky-guess'), 'Acertou no chute');
  assert.equal(getMockConfidenceInsightLabel('confident-miss'), 'Errou com certeza');
});

test('summarizes confidence, review flags and correction insights', () => {
  const summary = summarizeMockConfidence({
    questions: [{ correct: 1 }, { correct: 0 }, { correct: 2 }, { correct: 3 }],
    answers: { 0: 1, 1: 2, 2: 2 },
    confidence: { 0: 'chute', 1: 'certeza', 2: 'duvida' },
    reviewFlags: { 1: true, 3: true },
  });
  assert.equal(summary.luckyGuess, 1);
  assert.equal(summary.confidentMiss, 1);
  assert.equal(summary.reviewLater, 2);
  assert.equal(summary.unmarked, 1);
  assert.equal(summary.chute, 1);
  assert.equal(summary.certeza, 1);
});

test('exposes confidence and review-later markers in mock exam navigation', () => {
  const items = buildMockQuestionNavigation(
    [{ id: 'q1' }, { id: 'q2' }, { id: 'q3' }],
    { 0: 1 },
    1,
    { confidence: { 0: 'chute', 1: 'certeza' }, reviewFlags: { 1: true } },
  );
  assert.equal(items[0].confidence, 'chute');
  assert.equal(items[1].reviewLater, true);
  assert.match(items[0].ariaLabel, /Chute/);
  assert.match(items[1].ariaLabel, /Certeza/);
  assert.match(items[1].ariaLabel, /revisar depois/);
  assert.deepEqual(summarizeMockQuestionNavigation(items), {
    total: 3,
    answered: 1,
    unanswered: 2,
    reviewLater: 1,
    markedConfidence: 2,
    progress: 33,
  });
});
