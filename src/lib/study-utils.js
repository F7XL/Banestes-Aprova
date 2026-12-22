export function readStoredJson(storage, key, fallback) {
  try {
    const raw = storage?.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStoredJson(storage, key, value) {
  try {
    storage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function calculateWeightedScore(questions, answers) {
  const total = questions.length;
  const correct = questions.reduce(
    (sum, question, index) => sum + (answers[index] === question.correct ? 1 : 0),
    0,
  );
  const maxWeight = questions.reduce((sum, question) => sum + Number(question.weight ?? 1), 0);
  const earnedWeight = questions.reduce(
    (sum, question, index) => sum + (answers[index] === question.correct ? Number(question.weight ?? 1) : 0),
    0,
  );
  return {
    correct,
    total,
    earnedWeight,
    maxWeight,
    score: maxWeight > 0 ? Math.round((earnedWeight / maxWeight) * 1000) / 100 : 0,
  };
}

export function buildMockErrorEntries(questions, answers, date = new Date().toISOString()) {
  return questions.flatMap((question, index) => {
    if (!Number.isInteger(answers[index]) || answers[index] < 0 || answers[index] > 4 || answers[index] === question.correct) return [];
    return [{
      question: question.text,
      correctAnswer: question.options?.[question.correct],
      chosenAnswer: question.options?.[answers[index]],
      explanation: question.explanation || '',
      topic: question.topicTitle || '',
      subject: question.subjectName || '',
      date,
    }];
  });
}

export function getMockDraftCurrentIndex(value) {
  const index = value?.currentIndex;
  return Number.isInteger(index) && index >= 0 && index < (value?.questions?.length || 0) ? index : 0;
}

export function isValidMockDraft(value) {
  return Boolean(
    value &&
    Array.isArray(value.questions) &&
    value.questions.length === 70 &&
    value.answers &&
    typeof value.answers === 'object' &&
    !Array.isArray(value.answers),
  );
}

const DATABASE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const OFFLINE_ATTEMPT_SOURCES = new Set(['local-practice-offline', 'review-offline']);

export function getPendingTopicAttemptRows(rows, userId) {
  return (Array.isArray(rows) ? rows : []).filter((row) =>
    OFFLINE_ATTEMPT_SOURCES.has(row?.source) &&
    row.user_id === userId &&
    DATABASE_UUID.test(String(row.question_id || '')) &&
    typeof row.attempted_at === 'string' &&
    Number.isFinite(Date.parse(row.attempted_at)),
  );
}

/** Maps local offline attempts to the columns supported by question_attempts. */
export function buildTopicAttemptInsertRows(rows, userId) {
  if (!userId || !Array.isArray(rows)) return [];
  return rows.filter((row) => row?.user_id === userId).map((row) => ({
    user_id: userId,
    question_id: row.question_id,
    selected_option: row.selected_option ?? null,
    is_correct: Boolean(row.is_correct),
    attempted_at: row.attempted_at,
  }));
}

export function groupTopicAttemptRowsByTimestamp(rows) {
  const groups = new Map();
  for (const row of Array.isArray(rows) ? rows : []) {
    const group = groups.get(row.attempted_at) || [];
    group.push(row);
    groups.set(row.attempted_at, group);
  }
  return groups;
}

export function getTopicAttemptKey(row) {
  return [row?.question_id || '', row?.attempted_at || '', row?.selected_option ?? ''].join('|');
}

/** Reconciles pending offline attempts without dropping conflicting persisted answers. */
export function reconcileTopicAttemptRows(rows, existingRows) {
  const persistedByQuestion = new Map();
  for (const row of Array.isArray(existingRows) ? existingRows : []) {
    const matches = persistedByQuestion.get(row?.question_id) || [];
    matches.push(row);
    persistedByQuestion.set(row?.question_id, matches);
  }

  const syncedKeys = new Set();
  const missingRows = [];
  for (const row of Array.isArray(rows) ? rows : []) {
    const persisted = persistedByQuestion.get(row?.question_id) || [];
    if (!persisted.length) {
      missingRows.push(row);
      continue;
    }
    const hasConflict = persisted.some((saved) =>
      (saved.selected_option ?? null) !== (row.selected_option ?? null) ||
      Boolean(saved.is_correct) !== Boolean(row.is_correct)
    );
    if (hasConflict) {
      throw new Error('Já existe uma tentativa para esta questão e horário com dados diferentes. A fila foi preservada para revisão.');
    }
    syncedKeys.add(getTopicAttemptKey(row));
  }

  return { syncedKeys, missingRows };
}

export function removeSyncedTopicAttemptRows(rows, syncedKeys) {
  return (Array.isArray(rows) ? rows : []).filter((row) =>
    !OFFLINE_ATTEMPT_SOURCES.has(row?.source) || !syncedKeys.has(getTopicAttemptKey(row)),
  );
}

/** Applies a topic toggle to the latest supplied state snapshot. */
export function toggleProgressState(current = {}, topicId) {
  if (!topicId) return current;
  return { ...current, [topicId]: !Boolean(current[topicId]) };
}
