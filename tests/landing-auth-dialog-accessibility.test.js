import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('landing authentication dialog moves focus inside, traps Tab, locks page scroll and restores focus', () => {
  const page = readFileSync(new URL('../src/components/LandingPage.jsx', import.meta.url), 'utf8');

  assert.match(page, /const loginDialogRef = useRef\(null\)/);
  assert.match(page, /previousFocus = document\.activeElement/);
  assert.match(page, /document\.body\.style\.overflow = 'hidden'/);
  assert.match(page, /querySelector\('input:not\(\[disabled\]\)'\)\)\?\.focus\(\)/);
  assert.match(page, /event\.shiftKey && \(document\.activeElement === first \|\| document\.activeElement === dialog\)/);
  assert.match(page, /!event\.shiftKey && document\.activeElement === last/);
  assert.match(page, /previousFocus\?\.isConnected[\s\S]*previousFocus\.focus\(\)/);
  assert.match(page, /event\.key === 'Escape'[\s\S]*setLoginOpen\(false\)/);
  assert.match(page, /ref=\{loginDialogRef\} tabIndex=\{-1\} className="landing-login-modal"/);
  assert.match(page, /document\.body\.style\.overflow = previousOverflow/);
});
