const OFFLINE_ATTEMPT_SOURCES = new Set(['local-practice-offline', 'review-offline', 'mock-offline']);

export function getPerformanceAttemptKey(attempt) {
  return [attempt?.user_id || '', attempt?.question_id || '', attempt?.attempted_at || '', attempt?.selected_option ?? ''].join('|');
}

function sourcePriority(attempt) {
  if (OFFLINE_ATTEMPT_SOURCES.has(attempt?.source)) return 0;
  if (attempt?.source === 'local-practice') return 1;
  return 2;
}

/** Removes repeated representations of the same answer while preferring persisted rows. */
export function dedupePerformanceAttempts(attempts, userId) {
  const unique = new Map();
  for (const attempt of Array.isArray(attempts) ? attempts : []) {
    if (!attempt || (userId && attempt.user_id !== userId)) continue;
    const key = getPerformanceAttemptKey(attempt);
    const previous = unique.get(key);
    if (!previous || sourcePriority(attempt) > sourcePriority(previous)) unique.set(key, attempt);
  }
  return [...unique.values()];
}

export function mergePerformanceAttempts(localAttempts, remoteAttempts, userId) {
  const localRows = (Array.isArray(localAttempts) ? localAttempts : []).filter((row) => !userId || row?.user_id === userId);
  const remoteRows = (Array.isArray(remoteAttempts) ? remoteAttempts : []).filter((row) => !userId || row?.user_id === userId);
  return dedupePerformanceAttempts([...remoteRows, ...localRows], userId);
}

export function scopePerformanceAttempts(attempts, userId) {
  return dedupePerformanceAttempts(attempts, userId);
}
