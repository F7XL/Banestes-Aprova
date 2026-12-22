import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDailyStudyPlan } from '../src/lib/daily-study-plan.js';

const subjects = [
  { id: 'general', name: 'Português', exam_block: 'general' },
  { id: 'specific', name: 'Bancários', exam_block: 'specific' },
  { id: 'math', name: 'Matemática Financeira', exam_block: 'specific' },
];
const topics = [
  { id: 'g1', subject_id: 'general', title: 'Crase' },
  { id: 'g2', subject_id: 'general', title: 'Concordância' },
  { id: 's1', subject_id: 'specific', title: 'Crédito' },
  { id: 's2', subject_id: 'specific', title: 'Pix' },
  { id: 'm1', subject_id: 'math', title: 'Juros' },
];
const blueprint = [
  { name: 'Português', count: 10, weight: 1 },
  { name: 'Bancários', count: 15, weight: 2 },
  { name: 'Matemática Financeira', count: 5, weight: 2 },
];

test('places overdue reviews first and exposes their reason', () => {
  const result = buildDailyStudyPlan({ topics, subjects, blueprint, maxDailyMinutes: 60, dueReviews: [{ topicId: 'g1', overdueDays: 8, accuracy: 40, lapses: 2 }] });
  assert.equal(result.tasks[0].type, 'review');
  assert.match(result.tasks[0].reason, /Vencida há 8/);
});
test('gives weak topics higher priority than new topics', () => {
  const result = buildDailyStudyPlan({ topics, subjects, blueprint, maxDailyMinutes: 60, masteryTopics: [{ topicId: 'g1', level: 'weak', weightedAccuracy: 30 }] });
  assert.equal(result.tasks[0].type, 'weak');
});
test('keeps total planned time within daily capacity', () => {
  const result = buildDailyStudyPlan({ topics, subjects, blueprint, maxDailyMinutes: 60 });
  assert.ok(result.plannedMinutes <= 60);
  assert.ok(result.tasks.length > 0);
});
test('rotates subjects instead of stacking consecutive topics from one subject', () => {
  const result = buildDailyStudyPlan({ topics, subjects, blueprint, maxDailyMinutes: 120, masteryTopics: [{ topicId: 'g1', level: 'weak', weightedAccuracy: 10 }, { topicId: 'g2', level: 'weak', weightedAccuracy: 20 }] });
  assert.notEqual(result.tasks[0].subjectId, result.tasks[1].subjectId);
});
test('removes completed tasks and does not carry old-day backlog', () => {
  const today = buildDailyStudyPlan({ topics, subjects, blueprint, completedTaskIds: ['new:g1'], maxDailyMinutes: 180 });
  const nextDay = buildDailyStudyPlan({ topics, subjects, blueprint, completedTaskIds: [], maxDailyMinutes: 180 });
  assert.ok(!today.tasks.some((task) => task.id === 'new:g1'));
  assert.ok(nextDay.tasks.some((task) => task.id === 'new:g1'));
});
test('respects capacity and completion state', () => {
  const result = buildDailyStudyPlan({ topics, subjects, blueprint, maxDailyMinutes: 60, completedTaskIds: ['new:g1', 'new:g2'] });
  assert.ok(result.plannedMinutes <= 60);
  assert.ok(result.tasks.every((task) => !['new:g1', 'new:g2'].includes(task.id)));
});
test('does not invent recommendations when there are no topics', () => {
  const result = buildDailyStudyPlan({ topics: [], subjects, blueprint });
  assert.equal(result.isEmpty, true);
  assert.deepEqual(result.tasks, []);
});
test('uses exam blueprint counts to rank subject coverage', () => {
  const result = buildDailyStudyPlan({ topics, subjects, blueprint, maxDailyMinutes: 120 });
  const specificTask = result.tasks.find((task) => task.subjectId === 'specific');
  assert.equal(specificTask.subjectWeight, 30);
  assert.equal(specificTask.examBlock, 'specific');
  assert.equal(specificTask.examQuestionCount, 15);
});
test('prioritizes insufficient mastery as a learning task instead of declaring mastery', () => {
  const result = buildDailyStudyPlan({ topics, subjects, blueprint, masteryTopics: [{ topicId: 'g1', level: 'insufficient' }], maxDailyMinutes: 180 });
  assert.ok(result.tasks.some((task) => task.topicId === 'g1' && task.type === 'new'));
});
test('excludes edital heading rows and caps the generated plan', () => {
  const result = buildDailyStudyPlan({ topics: [...topics, { id: 'heading', subject_id: 'general', title: 'Conteúdo programático do edital' }], subjects, blueprint, limit: 2 });
  assert.equal(result.tasks.length, 2);
});

test('keeps repeated errors below the mastery sample as consolidation, not weak status', () => {
  const result = buildDailyStudyPlan({
    topics, subjects, blueprint, maxDailyMinutes: 180,
    performanceByTopic: { g1: { total: 2, correct: 0, accuracy: 0 } },
    masteryTopics: [{ topicId: 'g1', level: 'insufficient', total: 2, uniqueQuestions: 1, weightedAccuracy: 0 }],
    errorCountsByTopic: { g1: 3 },
  });
  const task = result.tasks.find((item) => item.topicId === 'g1');
  assert.equal(task.type, 'reinforce');
});

test('uses recent error notebook entries to raise reinforcement priority after enough evidence', () => {
  const result = buildDailyStudyPlan({
    topics, subjects, blueprint, maxDailyMinutes: 180,
    performanceByTopic: { g1: { total: 3, correct: 0, accuracy: 0 } },
    masteryTopics: [{ topicId: 'g1', level: 'weak', total: 3, uniqueQuestions: 2, weightedAccuracy: 0 }],
    errorCountsByTopic: { g1: 3 },
  });
  const task = result.tasks.find((item) => item.topicId === 'g1');
  assert.equal(task.type, 'weak');
  assert.match(task.reason, /3 erros no caderno/);
});
