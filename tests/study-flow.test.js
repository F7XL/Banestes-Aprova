import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = [
  readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../src/pages/SubjectsPage.jsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../src/pages/HomePage.jsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../src/components/VerticalizedEdital.jsx', import.meta.url), 'utf8'),
].join('\n');

test('opens topic theory before any practice questions', () => {
  assert.match(app, /normalizeTopicStudyStage\(topicStages\[t\.id\]\)/);
  assert.match(app, /stage === 'theory'/);
  assert.match(app, /Resolver questões deste tópico →/);
  assert.match(app, /Responda às questões para fixar os conceitos estudados/);
});

test('keeps diagnostic answers formative and out of scored question attempts', () => {
  const finishIndex = app.indexOf('async function finishTopicQuiz');
  const diagnosticBranch = app.indexOf("if(stage==='diagnostic'){", finishIndex);
  const diagnosticPersist = app.indexOf("trilora-diagnostic-attempts-", diagnosticBranch);
  const diagnosticReturn = app.indexOf("return;", diagnosticPersist);
  const attemptRows = app.indexOf('const rows=quiz.flatMap', finishIndex);
  assert.ok(finishIndex >= 0);
  assert.ok(diagnosticBranch > finishIndex);
  assert.ok(diagnosticPersist > diagnosticBranch);
  assert.ok(diagnosticReturn > diagnosticPersist);
  assert.ok(attemptRows > diagnosticReturn);
  assert.match(app, /source:'diagnostic'/);
  assert.match(app, /normalizeTopicStudyStage/);
});

test('provides a verticalized edital tracker with topic status and question accuracy', () => {
  assert.match(app, /EDITAL VERTICALIZADO/);
  assert.match(app, /Revisão pendente/);
  assert.match(app, /Sem questões respondidas/);
});

test('runs adaptive practice and a distinct verification stage after theory', () => {
  assert.match(app, /buildAdaptiveLearningPlan/);
  assert.match(app, /selectAdaptiveQuestions\(quizParts\.practice/);
  assert.match(app, /selectAdaptiveQuestions\(quizParts\.verification/);
  assert.match(app, /quizParts\.practice\.length \? 'practice' : 'complete'/);
  assert.match(app, /setTopicStage\(t\.id,'verification'\)/);
  assert.match(app, /setTopicStage\(t\.id,'complete'\)/);
});

test('does not strand topics when no practice questions are available', () => {
  assert.match(app, /quizParts\.practice\.length \? 'practice' : 'complete'/);
  assert.match(app, /!activeQuiz\.length&&\(stage==='practice'\|\|stage==='verification'\)/);
  assert.match(app, /Não há questões de fixação disponíveis neste tópico/);
});

test('starts a review assessment instead of allowing a manual completion marker', () => {
  assert.match(app, /startTopicReview/);
  assert.match(app, /setTopicStage\(topicId,'review'\)/);
  assert.match(app, /selectReviewQuestions\(quiz,performanceAttempts,t\.id/);
  assert.match(app, /Iniciar avaliação de revisão/);
  assert.match(app, /Corrigir revisão/);
  assert.match(app, /recordTopicReviewResult/);
  assert.match(app, /trilora-review-attempts-/);
  assert.doesNotMatch(app, /completeReview\(/);
});

test('review completion is scheduled only after attempts are persisted', () => {
  const finishIndex = app.indexOf('async function finishTopicQuiz');
  const persistIndex = app.indexOf('let attemptsPersisted=', finishIndex);
  const scheduleIndex = app.indexOf("if(stage==='review'&&activeUserIdRef.current===ownerId)", finishIndex);
  assert.ok(finishIndex >= 0);
  assert.ok(persistIndex > finishIndex);
  assert.ok(scheduleIndex > persistIndex);
  assert.match(app.slice(scheduleIndex, scheduleIndex + 1100), /if\(attemptsPersisted\)/);
});
