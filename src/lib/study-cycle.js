import { EXAM_BLUEPRINT } from './mock-exam.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const HEADING_PATTERN = /conteúdo programático do edital/i;

export function reviewIntervalDays(accuracy) {
  if (accuracy == null) return 1;
  if (accuracy < 60) return 1;
  if (accuracy < 80) return 3;
  if (accuracy < 95) return 7;
  return 14;
}

function hasSelectedOption(attempt) {
  if (!Object.prototype.hasOwnProperty.call(attempt, 'selected_option')) return true;
  return attempt.selected_option != null && String(attempt.selected_option).trim() !== '';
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
  cursor = 0,
  previewLimit = 6,
}) {
  const validTopics = topics.filter((topic) => !HEADING_PATTERN.test(topic.title || ''));
  const questionTopicById = new Map(questions.map((question) => [question.id, question.topic_id]));
  const performanceByTopic = new Map();

  for (const attempt of attempts) {
    if (!hasSelectedOption(attempt)) continue;
    const timestamp = Date.parse(attempt.attempted_at || '');
    if (!Number.isFinite(timestamp) || timestamp > now) continue;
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
  const dueReviews = validTopics.flatMap((topic) => {
    const performance = performanceByTopic.get(topic.id) || { total: 0, correct: 0, lastAttemptAt: null };
    const progressRow = progressByTopic.get(topic.id);
    const reviewedAt = reviewedAtByTopic[topic.id] || null;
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
      lastReviewedAt: new Date(baseAt).toISOString(),
      nextReviewAt: new Date(nextReviewAt).toISOString(),
      overdueDays: Math.floor((now - nextReviewAt) / DAY_MS),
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
