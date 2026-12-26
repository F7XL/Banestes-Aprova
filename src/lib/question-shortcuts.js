const OPTION_KEYS = {
  a: 0, b: 1, c: 2, d: 3, e: 4,
  1: 0, 2: 1, 3: 2, 4: 3, 5: 4,
};

const TEXT_ENTRY_TAGS = new Set(['TEXTAREA', 'SELECT']);
const NON_TEXT_INPUT_TYPES = new Set(['radio', 'checkbox', 'button', 'submit', 'reset', 'file', 'hidden', 'image', 'range', 'color']);

export const SHORTCUT_HINT = 'Atalhos: A–E ou 1–5 marcam a alternativa; a mesma tecla de novo risca; Enter confirma; setas mudam de questão.';

export function optionIndexFromKey(key) {
  const normalized = String(key || '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(OPTION_KEYS, normalized) ? OPTION_KEYS[normalized] : null;
}

function tagNameOf(node) {
  return String(node?.tagName || '').toUpperCase();
}

function inputTypeOf(node) {
  return String(node?.type || node?.getAttribute?.('type') || 'text').toLowerCase();
}

export function isTextEntryTarget(target) {
  if (!target) return false;
  const tag = tagNameOf(target);
  if (TEXT_ENTRY_TAGS.has(tag)) return true;
  if (tag === 'INPUT' && !NON_TEXT_INPUT_TYPES.has(inputTypeOf(target))) return true;
  if (target.isContentEditable) return true;
  return false;
}

export function isModalOpen(root = typeof document !== 'undefined' ? document : null) {
  if (!root?.querySelector) return false;
  return Boolean(root.querySelector('[aria-modal="true"], dialog[open], [role="dialog"][aria-modal="true"]'));
}

export function shouldIgnoreShortcutEvent(event, root) {
  if (!event || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return true;
  if (isModalOpen(root)) return true;
  const target = event.target;
  if (isTextEntryTarget(target)) return true;
  if (event.key === 'Enter' && (tagNameOf(target) === 'BUTTON' || tagNameOf(target) === 'A')) return true;
  if (typeof target?.closest === 'function' && target.closest('input, textarea, select, [contenteditable="true"], [aria-modal="true"], dialog')) {
    const host = target.closest('input, textarea, select, [contenteditable="true"], [aria-modal="true"], dialog');
    if (host && (isTextEntryTarget(host) || tagNameOf(host) === 'DIALOG' || host.getAttribute?.('aria-modal') === 'true')) return true;
  }
  return false;
}

export function toggleEliminatedOption(eliminated, optionIndex) {
  const next = new Set(Array.isArray(eliminated) ? eliminated : eliminated instanceof Set ? [...eliminated] : []);
  if (next.has(optionIndex)) next.delete(optionIndex);
  else next.add(optionIndex);
  return [...next].sort((a, b) => a - b);
}

export function resolveQuestionShortcut(event, {
  optionCount = 5,
  selectedIndex = null,
  lastOptionKey = null,
  locked = false,
} = {}) {
  const key = event?.key;
  if (key === 'Enter') return locked ? { type: 'none' } : { type: 'confirm' };
  if (key === 'ArrowLeft') return { type: 'prev' };
  if (key === 'ArrowRight') return { type: 'next' };

  const optionIndex = optionIndexFromKey(key);
  if (optionIndex == null || optionIndex >= optionCount) return { type: 'none' };
  if (locked) return { type: 'none' };

  const repeated = selectedIndex === optionIndex || lastOptionKey === String(key).toLowerCase();
  if (repeated) return { type: 'toggle-eliminate', optionIndex };
  return { type: 'select', optionIndex };
}

export function applyQuestionShortcut(action, state = {}) {
  const selectedIndex = Number.isInteger(state.selectedIndex) ? state.selectedIndex : null;
  const eliminated = Array.isArray(state.eliminated) ? state.eliminated : [];
  if (!action || action.type === 'none') return { ...state, selectedIndex, eliminated, changed: false };

  if (action.type === 'select') {
    return {
      ...state,
      selectedIndex: action.optionIndex,
      eliminated: eliminated.filter((index) => index !== action.optionIndex),
      lastOptionKey: String.fromCharCode(97 + action.optionIndex),
      changed: true,
    };
  }

  if (action.type === 'toggle-eliminate') {
    const nextEliminated = toggleEliminatedOption(eliminated, action.optionIndex);
    const struck = nextEliminated.includes(action.optionIndex);
    return {
      ...state,
      selectedIndex: struck && selectedIndex === action.optionIndex ? null : selectedIndex,
      eliminated: nextEliminated,
      lastOptionKey: null,
      changed: true,
    };
  }

  return { ...state, selectedIndex, eliminated, action: action.type, changed: true };
}
