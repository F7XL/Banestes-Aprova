const DAY_MS = 24 * 60 * 60 * 1000;

/** Returns a YYYY-MM-DD key using local calendar fields, never UTC conversion. */
export function getLocalDateKey(value = new Date()) {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (!Number.isFinite(date.getTime())) throw new RangeError('Invalid date');
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

/** Milliseconds until the next local midnight, respecting the local timezone/day length. */
export function getMsUntilNextLocalDay(value = new Date()) {
  const now = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (!Number.isFinite(now.getTime())) throw new RangeError('Invalid date');
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(1, nextMidnight.getTime() - now.getTime() + 25);
}
