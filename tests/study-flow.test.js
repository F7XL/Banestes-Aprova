import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

test('renders the topic diagnostic quiz before the lesson theory', () => {
  const diagnosticIndex = app.indexOf('<div className="lesson-quiz">');
  const theoryIndex = app.indexOf('<div className="lesson-kicker">MATERIAL DE ESTUDO');
  assert.ok(diagnosticIndex >= 0);
  assert.ok(theoryIndex > diagnosticIndex);
  assert.match(app, /Responda sem consultar o material/);
  assert.match(app, /stage==='diagnostic'&&practiceBlock/);
  assert.match(app, /setTopicStage\(t\.id,'theory'\)/);
});

test('provides a verticalized edital tracker with topic status and question accuracy', () => {
  assert.match(app, /EDITAL VERTICALIZADO/);
  assert.match(app, /Revisão pendente/);
  assert.match(app, /Sem questões respondidas/);
});
