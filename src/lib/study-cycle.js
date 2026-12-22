import { hasSelectedOption } from './attempt-utils.js';
import { dedupePerformanceAttempts } from './performance-data.js';
import { EXAM_BLUEPRINT } from './mock-exam.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const HEADING_PATTERN = /conteúdo programático do edital/i;

export function reviewIntervalDays(accuracy, streak = 0) {
  if (accuracy == null || accuracy < 50) return 1;
  if (accuracy < 70) return 2;
  if (accuracy < 85) return 4;
  if (accuracy < 95) return 7;
  return streak >= 2 ? 21 : 14;
}

function latestTimestamp(values) {
  const valid = values.map((value) => Date.parse(value || '')).filter(Number.isFinite);
  return valid.length ? Math.max(...valid) : null;
}

function buildWeightedSubjectOrder(subjects, topics) {
  const groups = subjects.map((subject) => {
    const subjectTopics = topics.filter((topic) => topic.subject_id === subject.id);
    const spec = EXAM_BLUEPRINT.find((item) => item.name === subject.name);
    const fallbackWeight = Number(subject.weight) === 2 ? 2 : 1;
    return {
      subject,
      topics: subjectTopics,
      weight: subjectTopics.length ? (spec ? spec.count * spec.weight : subjectTopics.length * fallbackWeight) : 0,
      current: 0,
      topicCursor: 0,
    };
  }).filter((group) => group.weight > 0);

  const totalWeight = groups.reduce((sum, group) => sum + group.weight, 0);
  const order = [];
  for (let slot = 0; slot < totalWeight; slot += 1) {
    let selected = null;
    for (const group of groups) {
      group.current += group.weight;
      if (!selected || group.current > selected.current) selected = group;
    }
    selected.current -= totalWeight;
    const topic = selected.topics[selected.topicCursor % selected.topics.length];
    selected.topicCursor += 1;
    order.push({
      cycleIndex: slot,
      subjectId: selected.subject.id,
      subjectName: selected.subject.name,
      topicId: topic.id,
      topicTitle: topic.title,
      weight: Number(selected.subject.weight) === 2 ? 2 : 1,
      examBlock: selected.subject.exam_block || 'general',
    });
  }
  return order;
}

export function buildStudyCycle({
  topics = [],
  subjects = [],
  questions = [],
  attempts = [],
  completed = {},
  progress = [],
  reviewState = {},
  now = Date.now(),
  windowDays = 180,
  cursor = 0,
  previewLimit = 6,
}) {
  const validTopics = topics.filter((topic) => !HEADING_PATTERN.test(topic.title || ''));
  const questionTopicById = new Map(questions.map((question) => [question.id, question.topic_id]));
  attempts = dedupePerformanceAttempts(attempts);
  const cutoff = now - Math.max(1, Number(windowDays) || 180) * DAY_MS;
  const performanceByTopic = new Map();

  for (const attempt of attempts) {
    if (!hasSelectedOption(attempt)) continue;
    const timestamp = Date.parse(attempt.attempted_at || '');
    if (!Number.isFinite(timestamp) || timestamp < cutoff || timestamp > now) continue;
    const topicId = attempt.topic_id || questionTopicById.get(attempt.question_id);
    if (!topicId) continue;
    const row = performanceByTopic.get(topicId) || { total: 0, correct: 0, lastAttemptAt: null };
    row.total += 1;
    if (attempt.is_correct === true) row.correct += 1;
    if (!row.lastAttemptAt || timestamp > Date.parse(row.lastAttemptAt)) row.lastAttemptAt = attempt.attempted_at;
    performanceByTopic.set(topicId, row);
  }

  const progressByTopic = new Map(progress.map((row) => [row.topic_id, row]));
  const reviewedAtByTopic = reviewState.reviewedAtByTopic || {};
  const scheduleByTopic = reviewState.scheduleByTopic || {};
  const dueReviews = validTopics.flatMap((topic) => {
    const scheduled = scheduleByTopic[topic.id];
    const performance = performanceByTopic.get(topic.id) || { total: 0, correct: 0, lastAttemptAt: null };
    const progressRow = progressByTopic.get(topic.id);
    const reviewedAt = reviewedAtByTopic[topic.id] || null;
    if (scheduled?.nextReviewAt) {
      const dueAt = Date.parse(scheduled.nextReviewAt);
      if (!Number.isFinite(dueAt) || now < dueAt) return [];
      const subject = subjects.find((item) => item.id === topic.subject_id);
      return [{
        topicId: topic.id,
        topicTitle: topic.title,
        subjectId: topic.subject_id,
        subjectName: subject?.name || 'Disciplina',
        total: Number(scheduled.total) || 0,
        correct: Number(scheduled.correct) || 0,
        accuracy: Number.isFinite(Number(scheduled.accuracy)) ? Number(scheduled.accuracy) : null,
        intervalDays: Number(scheduled.intervalDays) || 1,
        streak: Number(scheduled.streak) || 0,
        lapses: Number(scheduled.lapses) || 0,
        lastReviewedAt: scheduled.reviewedAt || reviewedAt || null,
        nextReviewAt: new Date(dueAt).toISOString(),
        overdueDays: Math.floor((now - dueAt) / DAY_MS),
        scheduled: true,
      }];
    }
    const baseAt = latestTimestamp([performance.lastAttemptAt, progressRow?.last_studied_at, reviewedAt]);
    if (baseAt == null || (!performance.total && !completed[topic.id] && !progressRow)) return [];
    const accuracy = performance.total ? Math.round(performance.correct / performance.total * 100) : null;
    const intervalDays = reviewIntervalDays(accuracy);
    const nextReviewAt = baseAt + intervalDays * DAY_MS;
    if (now < nextReviewAt) return [];
    const subject = subjects.find((item) => item.id === topic.subject_id);
    return [{
      topicId: topic.id,
      topicTitle: topic.title,
      subjectId: topic.subject_id,
      subjectName: subject?.name || 'Disciplina',
      total: performance.total,
      correct: performance.correct,
      accuracy,
      intervalDays,
      streak: 0,
      lapses: 0,
      lastReviewedAt: new Date(baseAt).toISOString(),
      nextReviewAt: new Date(nextReviewAt).toISOString(),
      overdueDays: Math.floor((now - nextReviewAt) / DAY_MS),
      scheduled: false,
    }];
  }).sort((a, b) => Date.parse(a.nextReviewAt) - Date.parse(b.nextReviewAt) || (a.accuracy ?? -1) - (b.accuracy ?? -1));

  const cycle = buildWeightedSubjectOrder(subjects, validTopics);
  const safeCursor = cycle.length ? ((Math.max(0, Number(cursor) || 0) % cycle.length)) : 0;
  const nextIndex = cycle.length
    ? Array.from({ length: cycle.length }, (_, offset) => (safeCursor + offset) % cycle.length)
      .find((index) => !completed[cycle[index].topicId]) ?? safeCursor
    : null;
  const nextItem = nextIndex == null ? null : cycle[nextIndex];
  const upcoming = cycle.length
    ? Array.from({ length: Math.min(previewLimit, cycle.length) }, (_, offset) => cycle[(nextIndex + offset) % cycle.length])
    : [];

  return {
    dueReviews,
    cycle,
    totalCycleItems: cycle.length,
    cursor: safeCursor,
    nextIndex,
    nextItem,
    upcoming,
    performanceByTopic: Object.fromEntries([...performanceByTopic.entries()].map(([topicId, row]) => [
      topicId,
      { ...row, accuracy: row.total ? Math.round(row.correct / row.total * 100) : null },
    ])),
  };
}

export function advanceStudyCycle(state = {}, totalItems = 0, steps = 1) {
  if (!totalItems) return { ...state, cursor: 0 };
  const current = Math.max(0, Number(state.cursor) || 0);
  return { ...state, cursor: (current + Math.max(1, Number(steps) || 1)) % totalItems };
}

export function recordTopicReview(state = {}, topicId, reviewedAt = new Date().toISOString()) {
  if (!topicId) return state;
  return {
    ...state,
    reviewedAtByTopic: {
      ...(state.reviewedAtByTopic || {}),
      [topicId]: reviewedAt,
    },
  };
}

export function recordTopicReviewResult(state = {}, topicId, {
  accuracy = null,
  total = 0,
  correct = 0,
  reviewedAt = new Date().toISOString(),
} = {}) {
  if (!topicId || !Number.isFinite(Date.parse(reviewedAt)) || !Number.isFinite(Number(total)) || Number(total) <= 0) {
    return { state, scheduled: null };
  }
  const hasAccuracy = accuracy !== null && accuracy !== undefined && Number.isFinite(Number(accuracy));
  const safeAccuracy = hasAccuracy
    ? Math.max(0, Math.min(100, Math.round(Number(accuracy))))
    : Math.round(Math.max(0, Math.min(Number(total), Number(correct) || 0)) / Number(total) * 100);
  const previous = state.scheduleByTopic?.[topicId] || {};
  const previousStreak = Math.max(0, Number(previous.streak) || 0);
  const previousLapses = Math.max(0, Number(previous.lapses) || 0);
  const streak = safeAccuracy >= 80 ? previousStreak + 1 : 0;
  const lapses = safeAccuracy < 60 ? previousLapses + 1 : previousLapses;
  const intervalDays = reviewIntervalDays(safeAccuracy, streak);
  const nextReviewAt = new Date(Date.parse(reviewedAt) + intervalDays * DAY_MS).toISOString();
  const scheduled = {
    accuracy: safeAccuracy,
    total: Number(total),
    correct: Math.max(0, Math.min(Number(total), Number(correct) || 0)),
    reviewedAt: new Date(reviewedAt).toISOString(),
    nextReviewAt,
    intervalDays,
    streak,
    lapses,
  };
  return {
    state: {
      ...state,
      reviewedAtByTopic: { ...(state.reviewedAtByTopic || {}), [topicId]: scheduled.reviewedAt },
      scheduleByTopic: { ...(state.scheduleByTopic || {}), [topicId]: scheduled },
    },
    scheduled,
  };
}

export function selectReviewQuestions(questions = [], attempts = [], topicId, limit = 5) {
  const items = Array.isArray(questions) ? questions : [];
  const relevantAttempts = (Array.isArray(attempts) ? attempts : []).filter((attempt) =>
    (attempt.topic_id === topicId || (!attempt.topic_id && items.some((question) => question.id === attempt.question_id)))
    && attempt.question_id != null
  );
  const lastAttemptByQuestion = new Map();
  for (const attempt of relevantAttempts) {
    const key = String(attempt.question_id);
    const timestamp = Date.parse(attempt.attempted_at || '');
    const previous = lastAttemptByQuestion.get(key);
    if (!previous || (Number.isFinite(timestamp) && timestamp > previous.timestamp)) {
      lastAttemptByQuestion.set(key, { timestamp: Number.isFinite(timestamp) ? timestamp : 0 });
    }
  }
  return items.map((question, index) => {
    const last = lastAttemptByQuestion.get(String(question.id ?? index));
    return { question, index, unused: !last, lastAttemptAt: last?.timestamp ?? -1 };
  }).sort((a, b) => Number(b.unused) - Number(a.unused) || a.lastAttemptAt - b.lastAttemptAt || a.index - b.index)
    .slice(0, Math.max(1, Number(limit) || 5))
    .map(({ question }) => question);
}
