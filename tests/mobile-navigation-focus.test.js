import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mobile navigation is a modal drawer with trapped and restored keyboard focus', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /const mobileSidebarRef=useRef\(null\)/);
  assert.match(app, /role=\{mobile\?'dialog':undefined\} aria-modal=\{mobile\?'true':undefined\}/);
  assert.match(app, /getFocusable\(\)\[0\]\?\.focus\(\)/);
  assert.match(app, /event\.shiftKey&&document\.activeElement===first/);
  assert.match(app, /!event\.shiftKey&&document\.activeElement===last/);
  assert.match(app, /event\.key==='Escape'\)\{event\.preventDefault\(\);setMobile\(false\)/);
  assert.match(app, /previousFocus\?\.isConnected&&typeof previousFocus\.focus==='function'\)previousFocus\.focus\(\{preventScroll:true\}\)/);
  assert.match(app, /mobile-bottom-nav" aria-label="Navegação principal" inert=\{mobile\} aria-hidden=\{mobile\}/);
  assert.match(app, /sidebar-backdrop" type="button" tabIndex=\{-1\} aria-hidden="true"/);
});

test('closed mobile sidebar is hidden from keyboard and assistive technology', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

  assert.match(css, /\.sidebar\{[^}]*visibility:hidden[^}]*\}\.sidebar\.show\{[^}]*visibility:visible/);
});
