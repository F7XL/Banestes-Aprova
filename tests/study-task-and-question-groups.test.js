import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('daily study task completion exposes its pressed state', () => {
  const page = readFileSync(new URL('../src/components/DailyStudyPlan.jsx', import.meta.url), 'utf8');

  assert.match(page, /aria-pressed=\{completedTaskIds\.includes\(task\.id\)\}/);
  assert.match(page, /Desfazer conclusão.*Marcar bloco concluído/);
});

test('mock exam question shortcuts are exposed as a named control group', () => {
  const page = readFileSync(new URL('../src/components/MockExamNavigator.jsx', import.meta.url), 'utf8');

  assert.match(page, /className="mock-exam-question-grid" role="group" aria-label="Ir diretamente para uma questão"/);
  assert.match(page, /aria-current=\{item\.current \? 'step' : undefined\}/);
});
