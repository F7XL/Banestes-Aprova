import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('intelligence availability dialog moves focus inside, traps Tab and restores focus on close', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /const intelligenceDialogRef=useRef\(null\)/);
  assert.match(app, /getFocusable\(\)\[0\]\?\.focus\(\)/);
  assert.match(app, /event\.shiftKey&&document\.activeElement===first/);
  assert.match(app, /!event\.shiftKey&&document\.activeElement===last/);
  assert.match(app, /previousFocus\.focus\(\)/);
  assert.match(app, /previousBodyOverflow=document\.body\.style\.overflow/);
  assert.match(app, /previousRootOverflow=document\.documentElement\.style\.overflow/);
  assert.match(app, /document\.body\.style\.overflow='hidden'/);
  assert.match(app, /document\.documentElement\.style\.overflow='hidden'/);
  assert.match(app, /document\.body\.style\.overflow=previousBodyOverflow/);
  assert.match(app, /document\.documentElement\.style\.overflow=previousRootOverflow/);
  assert.match(app, /event\.key==='Escape'\)\{setShowIntelligenceSoon\(false\)/);
  assert.match(app, /ref=\{intelligenceDialogRef\} tabIndex=\{-1\} className="intelligence-soon-card"/);
});
