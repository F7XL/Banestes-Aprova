import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Trilora Intelligence announces loading, search results and errors to assistive technology', () => {
  const page = readFileSync(new URL('../src/components/TriloraIntelligence.jsx', import.meta.url), 'utf8');

  assert.match(page, /role="status" aria-live="polite">Consultando sua cota/);
  assert.match(page, /className="notice error" role="alert"/);
  assert.match(page, /className="ai-research-form" onSubmit=\{runSearch\} aria-busy=\{searching\}/);
  assert.match(page, /className="notice error ai-search-notice" role="alert"/);
  assert.match(page, /role="status" aria-live="polite" aria-atomic="true"[\s\S]*searching \? 'Consultando as fontes…'/);
  assert.match(page, /<h3>\{results\.length\} fontes encontradas<\/h3>/);
});

test('Pomodoro exposes the selected phase and expanded details state', () => {
  const page = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');

  assert.match(page, /role="group" aria-label="Etapa do Pomodoro"/);
  assert.match(page, /aria-pressed=\{timer\.phase===key\}/);
  assert.match(page, /aria-expanded=\{details\} aria-controls="pomodoro-sidebar-details"/);
  assert.match(page, /id="pomodoro-sidebar-details" className="pomodoro-sidebar-details" hidden=\{!details\}/);
  assert.doesNotMatch(page, /pomodoro-launcher/);
  assert.doesNotMatch(page, /pomodoro-float-root/);
});
