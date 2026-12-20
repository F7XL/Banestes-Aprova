export const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'];

export function getOptionExplanationEntries(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
  return OPTION_KEYS.flatMap((key) => {
    const explanation = value[key];
    return typeof explanation === 'string' && explanation.trim()
      ? [{ key, explanation: explanation.trim() }]
      : [];
  });
}

export function getMissingOptionExplanationKeys(value) {
  const available = new Set(getOptionExplanationEntries(value).map((entry) => entry.key));
  return OPTION_KEYS.filter((key) => !available.has(key));
}
