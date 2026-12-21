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

  assert.match(renderer, /replace\(\/\\\\r\\\\n\|\\\\n\|\\\\r\/g,'\\n'\)/);
  assert.match(renderer, /const lines=String\\(parsed/);
  assert.match(renderer, /\\.replace\\(\/\\\\\\\\r\\\\\\\\n\\|\\\\\\\\n\\|\\\\\\\\r\/g/);
});

test('Pomodoro widget uses the TRILORA brand instead of the legacy product name', () => {
  const pomodoro = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');

  assert.match(pomodoro, /pomodoro-kicker">TRILORA</);
  assert.doesNotMatch(pomodoro, /pomodoro-kicker">BANESTES APROVA</);
});
