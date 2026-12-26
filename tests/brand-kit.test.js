import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const BRAND_ASSETS = [
  'trilora-symbol.svg',
  'trilora-symbol-dark.svg',
  'trilora-symbol-adaptive.svg',
  'trilora-logo-light.svg',
  'trilora-logo-dark.svg',
  'favicon.svg',
  'favicon.ico',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'manifest.webmanifest',
];

test('public brand assets from the Trilha Ascendente kit are present', () => {
  for (const file of BRAND_ASSETS) {
    assert.equal(existsSync(join(root, 'public', file)), true, `missing public/${file}`);
  }

  const symbol = readFileSync(join(root, 'public/trilora-symbol.svg'), 'utf8');
  assert.match(symbol, /viewBox="0 0 64 64"/);
  assert.match(symbol, /M6 17 H36 V27 H27 V55 H17 V27 H6 Z/);
  assert.match(symbol, /M33 27 V17 H40 L54 7 V17 L42 26 V27 Z/);
  assert.match(symbol, /cx="54" cy="8" r="5"/);
  assert.match(symbol, /#6735bc/);
  assert.match(symbol, /#0a745e/);
  assert.doesNotMatch(symbol, /#243342|#91B8D0/);
});

test('manifest.webmanifest describes Trilora with the PWA icons and default palette colors', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'public/manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.name, 'Trilora');
  assert.equal(manifest.short_name, 'Trilora');
  assert.equal(manifest.theme_color, '#6735bc');
  assert.equal(manifest.background_color, '#f6f5f1');
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(
    manifest.icons.map((icon) => icon.src),
    ['/icon-192.png', '/icon-512.png'],
  );
});

test('index.html declares favicons, the web manifest, and media-aware theme colors', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  assert.match(html, /<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml" \/>/);
  assert.match(html, /<link rel="icon" href="\/favicon\.ico" sizes="16x16 32x32 48x48" \/>/);
  assert.match(html, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png" \/>/);
  assert.match(html, /<link rel="manifest" href="\/manifest\.webmanifest" \/>/);
  assert.match(html, /<meta name="theme-color" content="#f6f5f1" media="\(prefers-color-scheme: light\)" \/>/);
  assert.match(html, /<meta name="theme-color" content="#161930" media="\(prefers-color-scheme: dark\)" \/>/);
  assert.doesNotMatch(html, /#18232E/i);
});

test('TriloraSymbol uses the official geometry and palette CSS variables', () => {
  const source = readFileSync(join(root, 'src/components/TriloraSymbol.jsx'), 'utf8');
  assert.match(source, /viewBox="0 0 64 64"/);
  assert.match(source, /M6 17 H36 V27 H27 V55 H17 V27 H6 Z/);
  assert.match(source, /M33 27 V17 H40 L54 7 V17 L42 26 V27 Z/);
  assert.match(source, /cx="54" cy="8" r="5"/);
  assert.match(source, /fill="var\(--primary\)"/);
  assert.match(source, /fill="var\(--link\)"/);
  assert.doesNotMatch(source, /#6735bc|#0a745e|#a78bfa|#3fd6b4/);
});

test('sidebar, landing page, and login dialog render TriloraSymbol instead of the static image', () => {
  const app = readFileSync(join(root, 'src/App.jsx'), 'utf8');
  const landing = readFileSync(join(root, 'src/components/LandingPage.jsx'), 'utf8');
  assert.match(app, /import TriloraSymbol from '\.\/components\/TriloraSymbol\.jsx'/);
  assert.match(app, /<div className="brand-mark"><TriloraSymbol \/><\/div>/);
  assert.doesNotMatch(app, /src="\/trilora-symbol\.svg"/);
  assert.match(landing, /import TriloraSymbol from '\.\/TriloraSymbol\.jsx'/);
  assert.match(landing, /<TriloraSymbol \/>/);
  assert.doesNotMatch(landing, /src="\/trilora-symbol\.svg"/);
});

test('brand-mark styling keeps the transparent symbol sharp in light and dark modes', () => {
  const css = readFileSync(join(root, 'src/style.css'), 'utf8');
  assert.match(css, /\.brand-mark \.trilora-symbol/);
  assert.match(css, /\.app\[data-mode="claro"\] \.brand-mark/);
  assert.match(css, /\.app\[data-mode="escuro"\] \.brand-mark/);
  assert.match(css, /\.app \.brand-mark\{[^}]*background:var\(--surface-2\)/);
});
