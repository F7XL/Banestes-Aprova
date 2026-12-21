import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('daily study capacity selector follows the active app theme on mobile', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

  assert.match(css, /\.app \.resource-card > label\.stat\{background:var\(--surface\);border:1px solid var\(--border\);color:var\(--text\)\}/);
  assert.match(css, /\.app \.resource-card > label\.stat select\{[^}]*background:var\(--header\);color:var\(--text\);[^}]*color-scheme:dark/);
  assert.match(css, /\.app\[data-theme="claro"\] \.resource-card > label\.stat select\{color-scheme:light\}/);
});
