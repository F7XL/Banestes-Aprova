import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mock exam UI exposes confidence, review-later and focus mode without leaving the local draft', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const navigator = readFileSync(new URL('../src/components/MockExamNavigator.jsx', import.meta.url), 'utf8');
  const meta = readFileSync(new URL('../src/components/MockExamQuestionMeta.jsx', import.meta.url), 'utf8');
  const focus = readFileSync(new URL('../src/components/MockExamFocusBar.jsx', import.meta.url), 'utf8');
  const insights = readFileSync(new URL('../src/components/MockExamCorrectionInsights.jsx', import.meta.url), 'utf8');

  assert.match(app, /banestes-mock-draft-/);
  assert.match(app, /confidence:mockConfidence,reviewFlags:mockReviewFlags/);
  assert.match(app, /<MockExamFocusBar /);
  assert.match(app, /<MockExamQuestionMeta /);
  assert.match(meta, /Certeza|MOCK_CONFIDENCE_LABELS/);
  assert.match(meta, /Revisar depois/);
  assert.match(focus, /Modo Foco/);
  assert.match(navigator, /Revisar depois/);
  assert.match(insights, /Acertou no chute/);
  assert.match(insights, /Errou com certeza/);
});

test('overview and evolution show streak goals, and insights show Pomodoro study-type split', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const card = readFileSync(new URL('../src/components/StudyConsistencyCard.jsx', import.meta.url), 'utf8');
  const insights = readFileSync(new URL('../src/components/PerformanceInsights.jsx', import.meta.url), 'utf8');
  const pomodoro = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');

  assert.equal((app.match(/<StudyConsistencyCard /g) || []).length, 2);
  assert.match(card, /Dias de folga/);
  assert.match(card, /Meta semanal de horas/);
  assert.match(card, /Meta semanal de questões/);
  assert.match(pomodoro, /Tipo de estudo/);
  assert.match(pomodoro, /buildPomodoroSessionNotes/);
  assert.match(insights, /Teoria, questões e revisão/);
  assert.match(insights, /dashboard\?\.studyTypes/);
});
