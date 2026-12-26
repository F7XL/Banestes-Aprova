import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  DEFAULT_PREFERENCES,
  LANDING_THEME_COLOR,
  MODE_IDS,
  PALETTE_BACKGROUNDS,
  PALETTE_IDS,
  PALETTES,
  applyAppearanceToDocument,
  applyLandingAppearanceToDocument,
  getPaletteBackground,
  getPaletteSwatches,
  migrateLegacyTheme,
  normalizeAppearance,
  normalizePreferences,
  syncThemeColorMeta,
} from '../src/lib/theme-palettes.js';

const PALETTE_TOKENS = {
  violeta: {
    claro: { bg: '#f6f5f1', primary: '#6735bc', link: '#0a745e', correct: '#0f5132', wrong: '#8c1d18' },
    escuro: { bg: '#161930', primary: '#a78bfa', link: '#3fd6b4', correct: '#d4f5e3', wrong: '#ffd9d4' },
  },
  indigo: {
    claro: { bg: '#f4f1ea', primary: '#2b3a8f', link: '#8b5d00', correct: '#14532d', wrong: '#8c1d18' },
    escuro: { bg: '#17181f', primary: '#9aa8ff', link: '#e3c54b', correct: '#d6f5e2', wrong: '#ffd9d4' },
  },
  floresta: {
    claro: { bg: '#f5f1e8', primary: '#2f5d45', link: '#a24c2a', correct: '#14532d', wrong: '#8a261c' },
    escuro: { bg: '#151c18', primary: '#8fc7a6', link: '#f0a07a', correct: '#d8f5e2', wrong: '#ffdcd5' },
  },
  cobalto: {
    claro: { bg: '#f4f6fb', primary: '#2454d6', link: '#6d3fd6', correct: '#0f5132', wrong: '#8f1428' },
    escuro: { bg: '#0f1320', primary: '#7ea2ff', link: '#b7a4ff', correct: '#d4f5e3', wrong: '#ffd9e0' },
  },
};

test('defaults to Violeta & Menta in light mode', () => {
  assert.equal(DEFAULT_PALETTE, 'violeta');
  assert.equal(DEFAULT_MODE, 'claro');
  assert.deepEqual(normalizeAppearance({}), { palette: 'violeta', mode: 'claro' });
  assert.deepEqual(normalizePreferences({}), DEFAULT_PREFERENCES);
});

test('migrates legacy localStorage themes without leaving a broken appearance state', () => {
  assert.deepEqual(migrateLegacyTheme('claro'), { palette: 'violeta', mode: 'claro' });
  assert.deepEqual(migrateLegacyTheme('petroleo'), { palette: 'violeta', mode: 'escuro' });
  assert.deepEqual(migrateLegacyTheme('azul'), { palette: 'violeta', mode: 'escuro' });
  assert.deepEqual(migrateLegacyTheme('sage'), { palette: 'violeta', mode: 'escuro' });
  assert.equal(migrateLegacyTheme('desconhecido'), null);

  assert.deepEqual(normalizeAppearance({ theme: 'claro' }), { palette: 'violeta', mode: 'claro' });
  assert.deepEqual(normalizeAppearance({ theme: 'petroleo' }), { palette: 'violeta', mode: 'escuro' });
  assert.deepEqual(normalizeAppearance({ theme: 'azul', fontSize: 'large' }), { palette: 'violeta', mode: 'escuro' });
  assert.deepEqual(normalizeAppearance({ theme: 'sage' }), { palette: 'violeta', mode: 'escuro' });
  assert.deepEqual(normalizeAppearance({ theme: 'quebrado' }), { palette: 'violeta', mode: 'claro' });
});

test('keeps an explicit palette and mode when the new preference shape is already saved', () => {
  assert.deepEqual(normalizeAppearance({ palette: 'cobalto', mode: 'escuro', theme: 'claro' }), {
    palette: 'cobalto',
    mode: 'escuro',
  });
  assert.deepEqual(normalizePreferences({ palette: 'floresta', mode: 'claro', fontSize: 'small', density: 'compact', reduceMotion: true }), {
    palette: 'floresta',
    mode: 'claro',
    fontSize: 'small',
    density: 'compact',
    reduceMotion: true,
  });
});

test('exposes four palettes with light and dark swatches', () => {
  assert.deepEqual(PALETTE_IDS, ['violeta', 'indigo', 'floresta', 'cobalto']);
  assert.deepEqual(MODE_IDS, ['claro', 'escuro']);
  assert.equal(PALETTES.length, 4);
  for (const palette of PALETTES) {
    assert.equal(getPaletteSwatches(palette.id, 'claro').length, 3);
    assert.equal(getPaletteSwatches(palette.id, 'escuro').length, 3);
  }
});

test('style.css defines the four palettes, both modes, and tokenized quiz contrast', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

  assert.match(css, /\.app\{[^}]*--primary:#6735bc;[^}]*--link:#0a745e;/s);
  assert.match(css, /\.app \.quiz-option\.correct,\.app \.quiz-option\.correct::after\{color:var\(--quiz-correct-text\)\}/);
  assert.match(css, /\.app \.quiz-option\.incorrect,\.app \.quiz-option\.incorrect::after\{color:var\(--quiz-wrong-text\)\}/);
  assert.doesNotMatch(css, /\.app\[data-theme="claro"\]/);
  assert.doesNotMatch(css, /#725322|#e5eee8/);
  assert.doesNotMatch(css, /\.app \.quiz-option\.correct\{[^}]*color:#d3f1e2/);
  assert.doesNotMatch(css, /\.app \.quiz-option\.incorrect\{[^}]*color:#ffe0d8/);

  for (const palette of PALETTE_IDS) {
    for (const mode of MODE_IDS) {
      const tokens = PALETTE_TOKENS[palette][mode];
      const block = css.match(new RegExp(`\\.app\\[data-palette="${palette}"\\]\\[data-mode="${mode}"\\]\\{([^}]+)\\}`));
      assert.ok(block, `missing tokens for ${palette}/${mode}`);
      assert.match(block[1], new RegExp(`--bg:${tokens.bg}`));
      assert.match(block[1], new RegExp(`--primary:${tokens.primary}`));
      assert.match(block[1], new RegExp(`--link:${tokens.link}`));
      assert.match(block[1], new RegExp(`--quiz-correct-text:${tokens.correct}`));
      assert.match(block[1], new RegExp(`--quiz-wrong-text:${tokens.wrong}`));
      assert.match(block[1], /--quiz-correct-text:/);
      assert.match(block[1], /--warning:/);
      assert.match(block[1], /--success:/);
      assert.match(block[1], /--danger:/);
    }
  }
});

test('settings panel lets the student choose palette and mode separately', () => {
  const source = readFileSync(new URL('../src/components/SettingsPanel.jsx', import.meta.url), 'utf8');
  assert.match(source, /from '\.\.\/lib\/theme-palettes\.js'/);
  assert.match(source, /PALETTES\.map/);
  assert.match(source, /MODES\.map/);
  assert.match(source, /update\(\{palette:item\.id\}\)/);
  assert.match(source, /update\(\{mode:item\.id\}\)/);
  assert.match(source, /getPaletteSwatches/);
  assert.match(source, /<h2>Modo<\/h2>/);
  assert.doesNotMatch(source, /petroleo|Petróleo/);
});

test('app applies palette and mode attributes and migrates stored preferences through the helper', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /from '\.\/lib\/theme-palettes\.js'/);
  assert.match(app, /normalizePreferences/);
  assert.match(app, /data-palette=\{preferences\.palette\}/);
  assert.match(app, /data-mode=\{preferences\.mode\}/);
  assert.match(app, /applyAppearanceToDocument\(\{palette:preferences\.palette,mode:preferences\.mode\}\)/);
  assert.match(app, /applyLandingAppearanceToDocument\(\)/);
  assert.doesNotMatch(app, /data-theme=\{preferences\.theme\}/);
});

test('palette backgrounds match the published brand tokens for every palette and mode', () => {
  for (const palette of PALETTE_IDS) {
    for (const mode of MODE_IDS) {
      assert.equal(getPaletteBackground(palette, mode), PALETTE_BACKGROUNDS[palette][mode]);
      assert.equal(getPaletteBackground(palette, mode), PALETTE_TOKENS[palette][mode].bg);
    }
  }
  assert.equal(getPaletteBackground('desconhecida', 'claro'), '#f6f5f1');
  assert.equal(LANDING_THEME_COLOR, '#161930');
});

test('theme switcher writes data-palette and data-mode on the document and syncs theme-color', () => {
  const metas = [
    { name: 'theme-color', content: '#f6f5f1', media: '(prefers-color-scheme: light)', removeAttribute(attr) { if (attr === 'media') delete this.media; }, setAttribute(attr, value) { this[attr] = value; }, remove() { this.removed = true; } },
    { name: 'theme-color', content: '#161930', media: '(prefers-color-scheme: dark)', removeAttribute(attr) { if (attr === 'media') delete this.media; }, setAttribute(attr, value) { this[attr] = value; }, remove() { this.removed = true; } },
  ];
  const doc = {
    documentElement: { dataset: {} },
    querySelectorAll(selector) {
      assert.equal(selector, 'meta[name="theme-color"]');
      return metas.filter((meta) => !meta.removed);
    },
  };

  applyAppearanceToDocument({ palette: 'cobalto', mode: 'escuro' }, doc);
  assert.equal(doc.documentElement.dataset.palette, 'cobalto');
  assert.equal(doc.documentElement.dataset.mode, 'escuro');
  assert.equal(metas[0].content, '#0f1320');
  assert.equal(metas[0].media, undefined);
  assert.equal(metas[1].removed, true);

  applyLandingAppearanceToDocument(doc);
  assert.equal(doc.documentElement.dataset.palette, 'violeta');
  assert.equal(doc.documentElement.dataset.mode, 'escuro');
  assert.equal(metas[0].content, '#161930');

  syncThemeColorMeta('#f6f5f1', doc);
  assert.equal(metas[0].content, '#f6f5f1');
});
