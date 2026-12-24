import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('daily study task completion exposes an accessible checkbox state', () => {
  const page = readFileSync(new URL('../src/components/DailyStudyPlan.jsx', import.meta.url), 'utf8');

  assert.match(page, /type="checkbox" checked=\{isDone\}/);
  assert.match(page, /aria-label=\{\(isDone\?'Desmarcar conclusão de ':'Marcar como concluído: '\)\+task\.topicTitle\}/);
  assert.match(page, /Bloco concluído.*Marcar bloco concluído/);
});

test('mock exam question shortcuts are exposed as a named control group', () => {
  const page = readFileSync(new URL('../src/components/MockExamNavigator.jsx', import.meta.url), 'utf8');

  assert.match(page, /className="mock-exam-question-grid" role="group" aria-label="Ir diretamente para uma questão"/);
  assert.match(page, /aria-current=\{item\.current \? 'step' : undefined\}/);
});
