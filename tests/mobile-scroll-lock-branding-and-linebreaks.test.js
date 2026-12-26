import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mobile drawer locks document scrolling and restores the original position and styles', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /const scrollY=window\.scrollY/);
  assert.match(app, /root\.style\.overflow='hidden'/);
  assert.match(app, /body\.style\.position='fixed'/);
  assert.match(app, /body\.style\.top=\`-\$\{scrollY\}px\`/);
  assert.match(app, /root\.style\.overflow=previousRootStyles\.overflow/);
  assert.match(app, /Object\.assign\(body\.style,previousBodyStyles\)/);
  assert.match(app, /window\.scrollTo\(0,scrollY\)/);
  assert.match(app, /previousFocus\.focus\(\{preventScroll:true\}\)/);
});

test('briefing renderer converts literal escaped line breaks before rendering text', () => {
  const renderer = readFileSync(new URL('../src/components/briefing-renderers.jsx', import.meta.url), 'utf8');

  assert.ok(renderer.includes("replace(/\\\\r\\\\n|\\\\n|\\\\r/g,'\\n')"));
  assert.ok(renderer.includes("const lines=String(parsed??'').replace("));
});
test('Pomodoro widget uses the TRILORA brand instead of the legacy product name', () => {
  const pomodoro = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');

  assert.match(pomodoro, /pomodoro-kicker">TRILORA</);
  assert.doesNotMatch(pomodoro, /pomodoro-kicker">BANESTES APROVA</);
});

test('application shell does not render a literal escaped newline between page sections', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.doesNotMatch(app, /\\\\n\s*\{page===/);
  assert.match(app, /\}\n\s*\{page==='evolution'/);
});

test('sidebar keeps its brand and bottom controls fixed while navigation scrolls independently', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

  assert.match(app, /<div className="brand">[\s\S]*?<div className="sidebar-navigation">/);
  assert.match(app, /<div className="sidebar-navigation">[\s\S]*?<div className="side-bottom">/);
  assert.match(css, /\.sidebar\s*\{[^}]*overflow:\s*hidden/);
  assert.match(css, /\.sidebar-navigation\s*\{[^}]*min-height:\s*0[^}]*overflow-y:\s*auto[^}]*overscroll-behavior-y:\s*contain/);
  assert.match(css, /\.sidebar \.side-bottom\s*\{[^}]*flex:\s*0 0 auto/);
});
