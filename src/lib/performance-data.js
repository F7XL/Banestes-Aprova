/** Returns only attempts owned by the active user without mutating the source array. */
export function scopePerformanceAttempts(attempts, userId) {
  const rows = Array.isArray(attempts) ? attempts : [];
  return rows.filter((attempt) => !userId || attempt?.user_id === userId);
}
