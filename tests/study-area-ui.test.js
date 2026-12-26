import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const subjects = readFileSync(new URL('../src/pages/SubjectsPage.jsx', import.meta.url), 'utf8');
const pomodoro = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');
const reading = readFileSync(new URL('../src/reading-comfort.css', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/study-area.css', import.meta.url), 'utf8');

test('navigation labels the subjects route as Área de Estudos without changing the page id', () => {
  assert.match(app, /page==='subjects'/);
  assert.match(app, /Área de Estudos/);
  assert.doesNotMatch(app, />Disciplinas</);
  assert.match(subjects, /<h1>Área de Estudos<\/h1>/);
});

test('theory reading alignment is scoped so Biblioteca keeps the global measure', () => {
  assert.match(reading, /\.study-reader \.lesson-section p/);
  assert.match(reading, /margin-inline:0/);
  assert.match(reading, /\.library-material-body > p/);
  assert.match(reading, /margin-inline:auto/);
});

test('Pomodoro lives in the sidebar and no longer uses the floating launcher', () => {
  assert.match(app, /<Pomodoro /);
  assert.match(app, /pomodoro-header-slot/);
  assert.match(pomodoro, /pomodoro-sidebar-root/);
  assert.doesNotMatch(pomodoro, /pomodoro-launcher/);
  assert.doesNotMatch(app, /pomodoro-float-root/);
});

test('study area uses token colors for completed journey and cycle checks', () => {
  assert.match(css, /\.topic-journey-node\.is-done \.topic-journey-marker\{[^}]*background:var\(--link\)/);
  assert.match(css, /\.topic-cycle-step\.is-done \.topic-cycle-index\{[^}]*background:var\(--link\)/);
  assert.match(css, /color:var\(--bg\)/);
});
