import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const subjects = readFileSync(new URL('../src/pages/SubjectsPage.jsx', import.meta.url), 'utf8');
const pomodoro = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');
const drawer = readFileSync(new URL('../src/components/StudyDrawer.jsx', import.meta.url), 'utf8');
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

test('Pomodoro stays mounted in the authenticated shell and no longer uses the floating launcher', () => {
  assert.match(app, /<Pomodoro /);
  assert.match(app, /pomodoro-header-slot/);
  assert.match(pomodoro, /pomodoro-sidebar-root/);
  assert.doesNotMatch(pomodoro, /pomodoro-launcher/);
  assert.doesNotMatch(app, /pomodoro-float-root/);
});

test('Zen theory reading hides the open sidebar Pomodoro and parks the same timer in the Índice drawer', () => {
  assert.match(app, /study-zen-open/);
  assert.match(app, /studyDrawerOpen=\{studyZenTheory&&studyDrawerOpen\}/);
  assert.match(css, /\.app\.study-zen-open \.sidebar/);
  assert.match(css, /\.app\.study-zen-open \.topbar/);
  assert.match(pomodoro, /study-drawer-pomodoro-slot/);
  assert.match(pomodoro, /studyDrawerOpen/);
  assert.match(drawer, /id="study-drawer-pomodoro-slot"/);
  assert.match(drawer, /Pomodoro/);
});

test('theory opens as a 700px Zen column with Índice drawer and end-of-reading choices', () => {
  assert.match(subjects, /study-zen-bar/);
  assert.match(subjects, /Índice/);
  assert.match(subjects, /Aa/);
  assert.match(subjects, /Terminou a leitura\?/);
  assert.match(subjects, /Assistir videoaula/);
  assert.match(subjects, /Buscar videoaula/);
  assert.match(subjects, /Resolver questões deste tópico →/);
  assert.match(subjects, /Tópico anterior/);
  assert.match(subjects, /Próximo tópico/);
  assert.doesNotMatch(subjects, /study-side-panel/);
  assert.doesNotMatch(subjects, /study-reader-toc/);
  assert.match(css, /max-width:700px/);
  assert.match(css, /\.study-zen-reader\{[^}]*max-width:700px/);
});

test('Índice drawer keeps secondary study tools available on demand', () => {
  assert.match(drawer, /role="dialog"/);
  assert.match(drawer, /aria-modal="true"/);
  assert.match(drawer, /Tópicos da disciplina/);
  assert.match(drawer, /Jornada da disciplina/);
  assert.match(drawer, /Ciclo do tópico/);
  assert.match(drawer, /Videoaula complementar/);
  assert.match(drawer, /Sobre este tópico/);
  assert.match(drawer, /Marcar como estudado/);
  assert.match(drawer, /Atalhos de teclado/);
  assert.match(drawer, /TopicJourneyBar/);
  assert.match(drawer, /TopicCycleIndicator/);
});

test('study area uses token colors for completed journey and cycle checks', () => {
  assert.match(css, /\.topic-journey-node\.is-done \.topic-journey-marker\{[^}]*background:var\(--link\)/);
  assert.match(css, /\.topic-cycle-step\.is-done \.topic-cycle-index\{[^}]*background:var\(--link\)/);
  assert.match(css, /color:var\(--bg\)/);
});
