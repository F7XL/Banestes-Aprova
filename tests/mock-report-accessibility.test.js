import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mock exam report tables expose named keyboard-scrollable regions', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const regions = app.match(/className="table-wrap mock-performance-table-wrap" role="region" aria-label="[^"]+" tabIndex=\{0\}/g) || [];

  assert.equal(regions.length, 3, 'all three mock report tables must be named and keyboard reachable');
  assert.match(app, /<th scope="col">Disciplina<\/th>/);
  assert.match(app, /<th scope="col">Disciplina \/ tópico<\/th>/);
  assert.equal((app.match(/<th scope="col">Aproveitamento \(respondidas\)<\/th>/g) || []).length, 2);
  assert.equal((app.match(/<th scope="col">Respondidas<\/th>/g) || []).length, 2);
  assert.match(app, /row\.answered==null\|\|row\.accuracy==null\?'—':row\.accuracy\+'%'/);
  assert.match(app, /<th scope="col">Questão<\/th>/);
});

test('mock report table wrapper supports horizontal scrolling and visible keyboard focus', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  const tableStyles = css.match(/\.mock-performance-table-wrap\{([^}]+)\}/);

  assert.ok(tableStyles);
  assert.match(tableStyles[1], /overflow-x:auto/);
  assert.match(css, /\.mock-performance-table-wrap:focus-visible\{\s*outline:2px solid var\(--link\)/);
});
