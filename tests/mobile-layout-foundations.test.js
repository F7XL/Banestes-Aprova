import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('app layout uses dynamic viewport sizing and prevents horizontal page overflow', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.app\s*\{[^}]*min-height:\s*100vh;[^}]*min-height:\s*100dvh;/s);
  assert.match(css, /\.app\s*\{[^}]*overflow-x:\s*clip;/s);
  assert.match(css, /body\s*\{[^}]*overflow-x:\s*clip;/s);
  assert.match(css, /\.app,\s*\.main,\s*\.content\s*\{[^}]*min-width:\s*0;/s);
});

test('mobile sidebar remains scrollable on short screens and respects safe areas', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.sidebar\s*\{[^}]*height:\s*100vh;[^}]*height:\s*100dvh;[^}]*overflow:\s*hidden;/s);
  assert.match(css, /\.sidebar-navigation\s*\{[^}]*overflow-y:\s*auto;/s);
  assert.match(css, /overscroll-behavior-y:\s*contain/);
  assert.match(css, /padding-bottom:\s*calc\(25px \+ env\(safe-area-inset-bottom, 0px\)\)/);
  assert.match(css, /padding-top:\s*calc\(25px \+ env\(safe-area-inset-top, 0px\)\)/);
});

test('sidebar and mock-exam question controls meet minimum mobile touch target sizing', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.sidebar \.nav\s*\{[^}]*min-height:\s*44px;/s);
  assert.match(css, /\.sidebar \.mobile-close\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;/s);
  assert.match(css, /\.mock-exam-question-jump\s*\{[^}]*min-height:\s*44px;/s);
});
