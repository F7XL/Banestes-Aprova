import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('authenticated app announces loading and errors to assistive technology', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /className="loading" role="status" aria-live="polite"/);
  assert.match(app, /\{error&&<div className="notice error" role="alert">\{error\}<\/div>\}/);
  assert.match(app, /pendingMockSync&&<div className="notice error" role="alert">/);
});

test('landing mobile menu toggle controls its navigation region', () => {
  const page = readFileSync(new URL('../src/components/LandingPage.jsx', import.meta.url), 'utf8');

  assert.match(page, /type="button" className="landing-mobile-toggle"[\s\S]*aria-controls="landing-primary-navigation"/);
  assert.match(page, /<nav id="landing-primary-navigation" className=\{mobileOpen/);
});
