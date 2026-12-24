import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDailyStudyPlan } from './daily-study-plan.js';

function buildPlan({ overdueDays, errorCount = 0 } = {}) {
  const topic = { id: 'topic-1', subject_id: 'subject-1', title: 'Ortografia' };
  const subject = { id: 'subject-1', name: 'Língua Portuguesa', exam_block: 'general' };
  const dueReviews = Number.isInteger(overdueDays)
    ? [{ topicId: topic.id, overdueDays, accuracy: 60 }]
    : [];
  const masteryTopics = errorCount
    ? [{ topicId: topic.id, level: 'weak', weightedAccuracy: 40, total: 2 }]
    : [];
  return buildDailyStudyPlan({
    topics: [topic],
    subjects: [subject],
    dueReviews,
    masteryTopics,
    performanceByTopic: errorCount ? { [topic.id]: { total: 2, correct: 1 } } : {},
    errorCountsByTopic: errorCount ? { [topic.id]: errorCount } : {},
    completed: {},
    maxDailyMinutes: 60,
  }).tasks[0];
}

test('plano diário flexiona dia/dias conforme o prazo da revisão', () => {
  assert.match(buildPlan({ overdueDays: 1 }).reason, /Vencida há 1 dia/);
  assert.match(buildPlan({ overdueDays: 2 }).reason, /Vencida há 2 dias/);
});

test('plano diário flexiona erro/erros no caderno', () => {
  assert.match(buildPlan({ errorCount: 1 }).reason, /1 erro no caderno/);
  assert.match(buildPlan({ errorCount: 2 }).reason, /2 erros no caderno/);
});
