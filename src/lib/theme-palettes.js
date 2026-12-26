export const PALETTE_IDS = Object.freeze(['violeta', 'indigo', 'floresta', 'cobalto']);
export const MODE_IDS = Object.freeze(['claro', 'escuro']);
export const DEFAULT_PALETTE = 'violeta';
export const DEFAULT_MODE = 'claro';

export const PALETTES = Object.freeze([
  {
    id: 'violeta',
    name: 'Violeta & Menta',
    description: 'Padrão recomendado. Violeta moderno com menta para o progresso.',
    recommended: true,
    swatches: {
      claro: ['#f6f5f1', '#6735bc', '#0a745e'],
      escuro: ['#161930', '#a78bfa', '#3fd6b4'],
    },
  },
  {
    id: 'indigo',
    name: 'Papel & Índigo Editorial',
    description: 'Papel quente com índigo profundo, pensado para leitura longa.',
    recommended: false,
    swatches: {
      claro: ['#f4f1ea', '#2b3a8f', '#8b5d00'],
      escuro: ['#17181f', '#9aa8ff', '#e3c54b'],
    },
  },
  {
    id: 'floresta',
    name: 'Floresta & Areia',
    description: 'Areia clara e verde musgo, com contraste calmo para foco.',
    recommended: false,
    swatches: {
      claro: ['#f5f1e8', '#2f5d45', '#a24c2a'],
      escuro: ['#151c18', '#8fc7a6', '#f0a07a'],
    },
  },
  {
    id: 'cobalto',
    name: 'Cobalto & Violeta Tech',
    description: 'Azul cobalto com violeta, em um visual sóbrio e técnico.',
    recommended: false,
    swatches: {
      claro: ['#f4f6fb', '#2454d6', '#6d3fd6'],
      escuro: ['#0f1320', '#7ea2ff', '#b7a4ff'],
    },
  },
]);

export const MODES = Object.freeze([
  { id: 'claro', name: 'Claro', description: 'Superfícies claras e texto escuro.' },
  { id: 'escuro', name: 'Escuro', description: 'Superfícies escuras e texto claro.' },
]);

export const DEFAULT_PREFERENCES = Object.freeze({
  palette: DEFAULT_PALETTE,
  mode: DEFAULT_MODE,
  fontSize: 'normal',
  density: 'comfortable',
  reduceMotion: false,
});

const LEGACY_THEME_MAP = Object.freeze({
  claro: { palette: 'violeta', mode: 'claro' },
  petroleo: { palette: 'violeta', mode: 'escuro' },
  azul: { palette: 'violeta', mode: 'escuro' },
  sage: { palette: 'violeta', mode: 'escuro' },
});

export function isPaletteId(value) {
  return PALETTE_IDS.includes(value);
}

export function isModeId(value) {
  return MODE_IDS.includes(value);
}

export function migrateLegacyTheme(theme) {
  return LEGACY_THEME_MAP[theme] ? { ...LEGACY_THEME_MAP[theme] } : null;
}

export function normalizeAppearance(saved = {}) {
  const palette = isPaletteId(saved.palette) ? saved.palette : null;
  const mode = isModeId(saved.mode) ? saved.mode : null;
  if (palette && mode) return { palette, mode };

  const migrated = migrateLegacyTheme(saved.theme);
  return {
    palette: palette || migrated?.palette || DEFAULT_PALETTE,
    mode: mode || migrated?.mode || DEFAULT_MODE,
  };
}

export function normalizePreferences(saved = {}) {
  const appearance = normalizeAppearance(saved);
  return {
    palette: appearance.palette,
    mode: appearance.mode,
    fontSize: ['small', 'normal', 'large'].includes(saved.fontSize) ? saved.fontSize : 'normal',
    density: saved.density === 'compact' ? 'compact' : 'comfortable',
    reduceMotion: Boolean(saved.reduceMotion),
  };
}

export function getPaletteSwatches(paletteId, modeId) {
  const palette = PALETTES.find((item) => item.id === paletteId) || PALETTES[0];
  const mode = isModeId(modeId) ? modeId : DEFAULT_MODE;
  return palette.swatches[mode];
}

export const PALETTE_BACKGROUNDS = Object.freeze({
  violeta: Object.freeze({ claro: '#f6f5f1', escuro: '#161930' }),
  indigo: Object.freeze({ claro: '#f4f1ea', escuro: '#17181f' }),
  floresta: Object.freeze({ claro: '#f5f1e8', escuro: '#151c18' }),
  cobalto: Object.freeze({ claro: '#f4f6fb', escuro: '#0f1320' }),
});

export const LANDING_THEME_COLOR = PALETTE_BACKGROUNDS.violeta.escuro;

export function getPaletteBackground(paletteId, modeId) {
  const palette = isPaletteId(paletteId) ? paletteId : DEFAULT_PALETTE;
  const mode = isModeId(modeId) ? modeId : DEFAULT_MODE;
  return PALETTE_BACKGROUNDS[palette][mode];
}

export function syncThemeColorMeta(color, doc = globalThis.document) {
  if (!doc?.querySelectorAll) return;
  const metas = [...doc.querySelectorAll('meta[name="theme-color"]')];
  if (!metas.length) {
    const meta = doc.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', color);
    doc.head?.appendChild(meta);
    return;
  }
  const [primary, ...rest] = metas;
  primary.removeAttribute('media');
  primary.setAttribute('content', color);
  rest.forEach((meta) => meta.remove());
}

export function applyAppearanceToDocument({ palette, mode } = {}, doc = globalThis.document) {
  if (!doc?.documentElement) return;
  const nextPalette = isPaletteId(palette) ? palette : DEFAULT_PALETTE;
  const nextMode = isModeId(mode) ? mode : DEFAULT_MODE;
  doc.documentElement.dataset.palette = nextPalette;
  doc.documentElement.dataset.mode = nextMode;
  syncThemeColorMeta(getPaletteBackground(nextPalette, nextMode), doc);
}

export function applyLandingAppearanceToDocument(doc = globalThis.document) {
  if (!doc?.documentElement) return;
  doc.documentElement.dataset.palette = DEFAULT_PALETTE;
  doc.documentElement.dataset.mode = 'escuro';
  syncThemeColorMeta(LANDING_THEME_COLOR, doc);
}
