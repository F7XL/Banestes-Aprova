import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPerformanceInsights } from '../src/lib/performance-insights.js';

test('builds a weighted internal preparation index from available evidence', () => {
  const result = buildPerformanceInsights({
    dashboard: { overall: { total: 100, accuracy: 80 }, mockTrend: [{ score: 7.2 }, { score: 7.5 }], subjects: [] },
    masteryMap: { totalTopics: 10, topics: Array.from({ length: 10 }, (_, i) => ({ total: 10, uniqueQuestions: 7, level: i < 6 ? 'mastered' : 'developing' })) },
  });
  assert.equal(result.readiness.score, 74);
  assert.equal(result.readiness.confidence.level, 'high');
  assert.match(result.readiness.disclaimer, /não representa probabilidade de aprovação/);
});
test('renormalizes the index when some evidence sources are missing', () => {
  const result = buildPerformanceInsights({ dashboard: { overall: { total: 40, accuracy: 60 }, mockTrend: [] }, masteryMap: { totalTopics: 0, topics: [] } });
  assert.equal(result.readiness.score, 60);
  assert.equal(result.readiness.components.length, 1);
});
test('does not invent an index without evidence', () => {
  const result = buildPerformanceInsights({ dashboard: { overall: { total: 0, accuracy: null }, mockTrend: [] }, masteryMap: { totalTopics: 0, topics: [] } });
  assert.equal(result.readiness.score, null);
  assert.equal(result.readiness.confidence.level, 'low');
  assert.equal(result.signals[0].title, 'Comece a construir seu histórico');
});
test('compares subject performance and highlights meaningful decline', () => {
  const result = buildPerformanceInsights({
    dashboard: { overall: { total: 40, accuracy: 60 }, comparison: { accuracyDelta: -12 }, subjects: [{ subjectId: 's1', name: 'Português', total: 10, accuracy: 40, accuracyDelta: -12, previousAccuracy: 52 }] },
    masteryMap: { topics: [], totalTopics: 0 },
  });
  assert.equal(result.subjectAlerts[0].trend, 'down');
  assert.ok(result.signals.some((item) => item.title === 'Aproveitamento em queda'));
});
test('reports topic coverage and weak-topic count', () => {
  const result = buildPerformanceInsights({
    dashboard: { overall: { total: 35, accuracy: 65 }, mockTrend: [] },
    masteryMap: { totalTopics: 4, topics: [{ total: 5, uniqueQuestions: 3, level: 'weak' }, { total: 4, uniqueQuestions: 3, level: 'mastered' }, { total: 0, uniqueQuestions: 0, level: 'insufficient' }, { total: 0, uniqueQuestions: 0, level: 'insufficient' }] },
  });
  assert.deepEqual(result.summary, { evaluatedTopics: 2, totalTopics: 4, mastered: 1, weak: 1, coverage: 50 });
  assert.ok(result.signals.some((item) => item.title.includes('precisam de reforço')));
});
test('does not call a small recent sample a reliable decline', () => {
  const result = buildPerformanceInsights({
    dashboard: { overall: { total: 2, accuracy: 0 }, comparison: { accuracyDelta: -20 }, subjects: [] },
    masteryMap: { topics: [], totalTopics: 0 },
  });
  assert.ok(result.signals.some((item) => item.title === 'Amostra ainda pequena'));
  assert.equal(result.readiness.confidence.level, 'low');
});
test('keeps subject alerts limited to subjects with at least three attempts', () => {
  const result = buildPerformanceInsights({
    dashboard: { overall: { total: 50, accuracy: 70 }, subjects: [{ name: 'A', total: 2, accuracy: 0 }, { name: 'B', total: 3, accuracy: 50 }] },
    masteryMap: { topics: [], totalTopics: 0 },
  });
  assert.equal(result.subjectAlerts.length, 1);
  assert.equal(result.subjectAlerts[0].name, 'B');
});

test('does not count a topic with only two answers as sufficiently evaluated', () => {
  const result = buildPerformanceInsights({
    dashboard: { overall: { total: 2, accuracy: 50 }, mockTrend: [] },
    masteryMap: { totalTopics: 4, topics: [
      { total: 2, uniqueQuestions: 2, level: 'insufficient' },
      { total: 0, uniqueQuestions: 0, level: 'insufficient' },
      { total: 0, uniqueQuestions: 0, level: 'insufficient' },
      { total: 0, uniqueQuestions: 0, level: 'insufficient' },
    ] },
  });
  assert.equal(result.summary.evaluatedTopics, 0);
  assert.equal(result.summary.coverage, 0);
  assert.equal(result.readiness.components.some((item) => item.key === 'mastery'), false);
});
