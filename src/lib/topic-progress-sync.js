const VALID_STATUSES = new Set(['completed', 'not_started']);

function isValidTimestamp(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

export function normalizeTopicProgressOutbox(rows, userId, validTopicIds) {
  if (!Array.isArray(rows) || !userId) return [];
  const allowedIds = validTopicIds instanceof Set ? validTopicIds : null;
  const latestByTopic = new Map();

  for (const row of rows) {
    if (
      row?.user_id !== userId ||
      !row.topic_id ||
      (allowedIds && !allowedIds.has(row.topic_id)) ||
      !VALID_STATUSES.has(row.status) ||
      !isValidTimestamp(row.queued_at) ||
      (row.last_studied_at != null && !isValidTimestamp(row.last_studied_at))
    ) continue;

    const current = latestByTopic.get(row.topic_id);
    if (!current || Date.parse(row.queued_at) > Date.parse(current.queued_at)) {
      latestByTopic.set(row.topic_id, {
        user_id: userId,
        topic_id: row.topic_id,
        status: row.status,
        last_studied_at: row.last_studied_at || null,
        queued_at: row.queued_at,
      });
    }
  }

  return [...latestByTopic.values()].sort((a, b) => a.topic_id.localeCompare(b.topic_id));
}

export function queueTopicProgressUpdate(rows, userId, topicId, completed, now = new Date().toISOString()) {
  if (!userId || !topicId || typeof completed !== 'boolean' || !isValidTimestamp(now)) {
    return Array.isArray(rows) ? rows : [];
  }

  const currentRows = Array.isArray(rows) ? rows : [];
  const previous = currentRows.find((row) => row?.user_id === userId && row?.topic_id === topicId);
  const requestedAt = Date.parse(now);
  const previousAt = Date.parse(previous?.queued_at || '');
  const queuedAt = Number.isFinite(previousAt) && requestedAt <= previousAt
    ? new Date(previousAt + 1).toISOString()
    : new Date(requestedAt).toISOString();

  return [
    ...currentRows.filter((row) => row?.user_id !== userId || row?.topic_id !== topicId),
    {
      user_id: userId,
      topic_id: topicId,
      status: completed ? 'completed' : 'not_started',
      last_studied_at: completed ? queuedAt : null,
      queued_at: queuedAt,
    },
  ];
}

export function mergeTopicProgressState(localDone, remoteRows, pendingRows, validTopicIds) {
  const allowedIds = validTopicIds instanceof Set ? validTopicIds : null;
  const merged = {};

  if (localDone && typeof localDone === 'object' && !Array.isArray(localDone)) {
    for (const [topicId, completed] of Object.entries(localDone)) {
      if ((!allowedIds || allowedIds.has(topicId)) && typeof completed === 'boolean') {
        merged[topicId] = completed;
      }
    }
  }

  for (const row of Array.isArray(remoteRows) ? remoteRows : []) {
    if (!row?.topic_id || (allowedIds && !allowedIds.has(row.topic_id))) continue;
    if (row.status === 'completed' || row.status === 'not_started') {
      merged[row.topic_id] = row.status === 'completed';
    }
  }

  for (const row of normalizeTopicProgressOutbox(pendingRows, pendingRows?.[0]?.user_id, allowedIds)) {
    merged[row.topic_id] = row.status === 'completed';
  }

  return merged;
}

export function removeSyncedTopicProgressRows(rows, syncedRows) {
  const synced = new Set(
    (Array.isArray(syncedRows) ? syncedRows : []).map((row) =>
      String(row?.user_id || '') + '|' + String(row?.topic_id || '') + '|' + String(row?.queued_at || ''),
    ),
  );

  return (Array.isArray(rows) ? rows : []).filter((row) =>
    !synced.has(String(row?.user_id || '') + '|' + String(row?.topic_id || '') + '|' + String(row?.queued_at || '')),
  );
}
