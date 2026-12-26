import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('study dashboards expose progress indicators with names and numeric values', () => {
  const home = readFileSync(new URL('../src/pages/HomePage.jsx', import.meta.url), 'utf8');
  const evolution = readFileSync(new URL('../src/pages/EvolutionPage.jsx', import.meta.url), 'utf8');
  const insights = readFileSync(new URL('../src/components/PerformanceInsights.jsx', import.meta.url), 'utf8');
  const mastery = readFileSync(new URL('../src/components/MasteryMap.jsx', import.meta.url), 'utf8');

  assert.match(home, /role="progressbar" aria-label="Progresso da meta diária de foco" aria-valuemin=\{0\} aria-valuemax=\{dailyGoalMinutes\}/);
  assert.match(home, /role="progressbar" aria-label="Meta diária de foco" aria-valuemin=\{0\} aria-valuemax=\{dailyGoalMinutes\}/);
  assert.match(home, /role="progressbar" aria-label=\{'Tópicos concluídos em '\+s\.name\}/);
  assert.match(evolution, /role="progressbar" aria-label=\{'Aproveitamento em '\+item\.name\}/);
  assert.match(insights, /role="progressbar" aria-label=\{item\.label \+ ': ' \+ item\.evidence\}/);
  assert.match(insights, /role="progressbar" aria-label=\{'Aproveitamento em ' \+ subject\.name\}/);
  assert.match(mastery, /role="progressbar" aria-label=\{'Cobertura de ' \+ subject\.subjectName\}/);
  assert.match(mastery, /role="progressbar" aria-label=\{'Aproveitamento em ' \+ topic\.topicTitle\}/);
});

test('Pomodoro and Intelligence expose bounded progress values to assistive technology', () => {
  const pomodoro = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');
  const intelligence = readFileSync(new URL('../src/components/TriloraIntelligence.jsx', import.meta.url), 'utf8');

  assert.match(pomodoro, /role="progressbar" aria-label="Meta diária de foco" aria-valuemin=\{0\} aria-valuemax=\{goal\}/);
  assert.match(pomodoro, /aria-valuenow=\{Math\.min\(todayMinutes,goal\)\}/);
  assert.match(intelligence, /role="progressbar" aria-label="Solicitações utilizadas" aria-valuemin=\{0\} aria-valuemax=\{limit\}/);
  assert.match(intelligence, /aria-valuenow=\{Math\.min\(limit, Math\.max\(0, used\)\)\}/);
});
