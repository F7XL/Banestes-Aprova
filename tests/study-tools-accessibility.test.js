import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Trilora Intelligence announces loading, search results and errors to assistive technology', () => {
  const page = readFileSync(new URL('../src/components/TriloraIntelligence.jsx', import.meta.url), 'utf8');

  assert.match(page, /role="status" aria-live="polite">Consultando sua cota/);
  assert.match(page, /className="notice error" role="alert"/);
  assert.match(page, /className="ai-research-form" onSubmit=\{runSearch\} aria-busy=\{searching\}/);
  assert.match(page, /className="notice error ai-search-notice" role="alert"/);
  assert.match(page, /Consultando as fontes…<\/p>/);
  assert.match(page, /h3 role="status" aria-live="polite">\{results\.length\} fontes encontradas/);
});

test('Pomodoro exposes the selected phase and expanded details state', () => {
  const page = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');

  assert.match(page, /role="group" aria-label="Etapa do Pomodoro"/);
  assert.match(page, /aria-pressed=\{timer\.phase===key\}/);
  assert.match(page, /aria-expanded=\{details\} aria-controls="pomodoro-float-details"/);
  assert.match(page, /id="pomodoro-float-details" className="pomodoro-float-details" hidden=\\{!details\\}/);
});
