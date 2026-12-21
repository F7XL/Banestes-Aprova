export function createQuestionTimingState(initialElapsedMsByIndex = {}) {
  const elapsedMsByIndex = {};
  for (const [key, value] of Object.entries(initialElapsedMsByIndex || {})) {
    const index = Number(key); const milliseconds = Number(value);
    if (Number.isInteger(index) && index >= 0 && Number.isFinite(milliseconds) && milliseconds > 0) elapsedMsByIndex[index] = milliseconds;
  }
  return { elapsedMsByIndex, activeSinceByIndex: {} };
}

export function updateQuestionVisibility(state, index, visible, now = 0) {
  if (!Number.isInteger(index) || index < 0) return state;
  const elapsedMsByIndex = { ...(state?.elapsedMsByIndex || {}) };
  const activeSinceByIndex = { ...(state?.activeSinceByIndex || {}) };
  if (visible) {
    if (activeSinceByIndex[index] == null) activeSinceByIndex[index] = now;
  } else if (activeSinceByIndex[index] != null) {
    elapsedMsByIndex[index] = (elapsedMsByIndex[index] || 0) + Math.max(0, now - activeSinceByIndex[index]);
    delete activeSinceByIndex[index];
  }
  return { elapsedMsByIndex, activeSinceByIndex };
}

export function pauseQuestionTimers(state, now = 0) {
  const elapsedMsByIndex = { ...(state?.elapsedMsByIndex || {}) };
  for (const [key, startedAt] of Object.entries(state?.activeSinceByIndex || {})) {
    elapsedMsByIndex[key] = (elapsedMsByIndex[key] || 0) + Math.max(0, now - startedAt);
  }
  return { elapsedMsByIndex, activeSinceByIndex: {} };
}

export function resumeQuestionTimers(state, visibleIndexes, now = 0) {
  const activeSinceByIndex = { ...(state?.activeSinceByIndex || {}) };
  for (const index of visibleIndexes || []) {
    if (Number.isInteger(index) && index >= 0 && activeSinceByIndex[index] == null) activeSinceByIndex[index] = now;
  }
  return { elapsedMsByIndex: { ...(state?.elapsedMsByIndex || {}) }, activeSinceByIndex };
}

export function finalizeQuestionTimings(state, now, questions = [], answers = {}) {
  const paused = pauseQuestionTimers(state, now);
  const questionTimings = (Array.isArray(questions) ? questions : []).map((question, index) => ({
    index,
    questionId: question?.id || null,
    subjectName: question?.subjectName || 'Disciplina não identificada',
    topicTitle: question?.topicTitle || 'Tópico não identificado',
    seconds: Math.round((paused.elapsedMsByIndex[index] || 0) / 1000),
    answered: Number.isInteger(answers[index]) && answers[index] >= 0 && answers[index] <= 4,
  }));
  const totalSeconds = questionTimings.reduce((sum, item) => sum + item.seconds, 0);
  const timedQuestionCount = questionTimings.filter((item) => item.seconds > 0).length;
  return {
    state: paused,
    questionTimings,
    totalSeconds,
    timedQuestionCount,
    averageSecondsPerQuestion: timedQuestionCount
      ? Math.round((totalSeconds / timedQuestionCount) * 10) / 10
      : null,
  };
}
