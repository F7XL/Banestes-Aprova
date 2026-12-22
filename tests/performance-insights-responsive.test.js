import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('preparation overview switches to one column on narrow screens', () => {
  const component = readFileSync(new URL('../src/components/PerformanceInsights.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(component, /className="readiness-overview"/);
  assert.match(component, /className="readiness-score"/);
  assert.match(css, /\.readiness-overview\s*\{[^}]*grid-template-columns:\s*minmax\(110px,\s*160px\)\s+minmax\(0,\s*1fr\)/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)\s*\{[^}]*\.readiness-overview\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
});

test('performance coverage label explains that evaluated topics meet the minimum sample', () => {
  const component = readFileSync(new URL('../src/components/PerformanceInsights.jsx', import.meta.url), 'utf8');
  assert.match(component, /evaluatedTopics\}\/\{insights\.summary\.totalTopics\} com amostra mínima/);
});
