import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mobile bottom navigation reserves content space at every supported width', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  const mobileNavigation = css.match(/@media\(max-width:700px\)\{([\s\S]*?)\.mobile-bottom-nav\{/);

  assert.ok(mobileNavigation, 'mobile navigation breakpoint must exist');
  assert.match(
    mobileNavigation[1],
    /\.app\{padding-bottom:calc\(76px \+ env\(safe-area-inset-bottom, 0px\)\)\}/,
    'content must clear the fixed bottom bar and iPhone safe area through 700px',
  );
});

test('mobile navigation drawer can be closed with Escape and has a named close button', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /if\(event\.key==='Escape'\)setMobile\(false\)/);
  assert.match(app, /className="icon-btn mobile-close" aria-label="Fechar menu"/);
});
