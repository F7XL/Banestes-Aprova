const OFFLINE_ATTEMPT_SOURCES = new Set(['local-practice-offline', 'review-offline']);

/** Builds a stable identity shared by local outbox rows and persisted attempts. */
export function getPerformanceAttemptKey(attempt) {
  return [
    attempt?.user_id || '',
    attempt?.question_id || '',
    attempt?.attempted_at || '',
    attempt?.selected_option ?? '',
  ].join('|');
}

/**
 * Merges local history with remote attempts, dropping only offline queue rows
 * whose exact answer is already persisted remotely. Local-only practice remains.
 */
export function mergePerformanceAttempts(localAttempts, remoteAttempts, userId) {
  const localRows = Array.isArray(localAttempts) ? localAttempts : [];
  const remoteRows = (Array.isArray(remoteAttempts) ? remoteAttempts : [])
    .filter((row) => !userId || row?.user_id === userId);
  const persistedKeys = new Set(remoteRows.map(getPerformanceAttemptKey));
  const retainedLocalRows = localRows.filter((row) => {
    if (userId && row?.user_id !== userId) return false;
    return !OFFLINE_ATTEMPT_SOURCES.has(row?.source) || !persistedKeys.has(getPerformanceAttemptKey(row));
  });
  return [...remoteRows, ...retainedLocalRows];
}

/** Returns only attempts owned by the active user without mutating the source array. */
export function scopePerformanceAttempts(attempts, userId) {
  const rows = Array.isArray(attempts) ? attempts : [];
  return rows.filter((attempt) => !userId || attempt?.user_id === userId);
}
