import { readStoredJson, writeStoredJson } from './study-utils.js';

const queueTails = new Map();
function withQueueLock(userId, key, operation) {
  const lockName = `banestes-queue:${userId}:${key}`;
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(lockName, { mode: 'exclusive' }, operation);
  }
  const previous = queueTails.get(lockName) || Promise.resolve();
  const current = previous.catch(() => {}).then(operation);
  const tail = current.finally(() => { if (queueTails.get(lockName) === tail) queueTails.delete(lockName); });
  queueTails.set(lockName, tail);
  return current;
}
export function runUserQueueTask(userId, taskName, operation) {
  if (!userId || !taskName || typeof operation !== 'function') return Promise.resolve(undefined);
  return withQueueLock(userId, `task:${taskName}`, operation);
}

export function mutateUserQueue(storage, key, userId, mutate, { ownerField = 'userId', maxItems = 1000 } = {}) {
  if (!storage || !key || !userId || typeof mutate !== 'function') return Promise.resolve({ ok: false, records: [] });
  return withQueueLock(userId, key, () => {
    const stored = readStoredJson(storage, key, []);
    const all = Array.isArray(stored) ? stored : [];
    const owned = all.filter((row) => row?.[ownerField] === userId);
    const other = all.filter((row) => row?.[ownerField] !== userId);
    const changed = mutate(owned);
    if (!Array.isArray(changed)) return { ok: false, records: owned };
    const records = changed.slice(0, maxItems);
    return { ok: writeStoredJson(storage, key, [...records, ...other]), records };
  });
}
export function appendUserQueueItems(storage, key, userId, items, options = {}) {
  const { identityField = 'id', ...queueOptions } = options;
  const ownerField = queueOptions.ownerField || 'userId';
  const incoming = (Array.isArray(items) ? items : []).filter((row) => row?.[ownerField] === userId);
  return mutateUserQueue(storage, key, userId, (current) => {
    const byId = new Map(current.map((row) => [row?.[identityField], row]));
    for (const row of incoming) if (row?.[identityField] != null) byId.set(row[identityField], { ...byId.get(row[identityField]), ...row });
    return [...byId.values()];
  }, queueOptions);
}
export function upsertUserQueueItem(storage, key, userId, item, options = {}) {
  return appendUserQueueItems(storage, key, userId, [item], options);
}
export function removeUserQueueItems(storage, key, userId, identities, options = {}) {
  const { identityField = 'id', ...queueOptions } = options;
  const remove = new Set(Array.isArray(identities) ? identities : [identities]);
  return mutateUserQueue(storage, key, userId, (current) => current.filter((row) => !remove.has(row?.[identityField])), queueOptions);
}
