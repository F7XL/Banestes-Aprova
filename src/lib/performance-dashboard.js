import { hasSelectedOption } from './attempt-utils.js';
import { dedupePerformanceAttempts } from './performance-data.js';
import { getLocalDateKey } from './local-date.js';
import { buildStudyConsistency } from './study-consistency.js';
import { summarizePomodoroStudyTypes } from './pomodoro.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfWeek(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
}

export function buildPerformanceDashboard({ subjects = [], topics = [], questions = [], attempts = [], mockHistory = [], sessions = [], now = Date.now(), restWeekdays, weeklyHourGoal, weeklyQuestionGoal } = {}) {
  subjects = Array.isArray(subjects) ? subjects : [];
  topics = Array.isArray(topics) ? topics : [];
  questions = Array.isArray(questions) ? questions : [];
  attempts = dedupePerformanceAttempts(attempts);
  mockHistory = Array.isArray(mockHistory) ? mockHistory : [];
  sessions = Array.isArray(sessions) ? sessions : [];
  const questionById = new Map(questions.map((question) => [question.id, question]));
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  const subjectById = new Map(subjects.map((subject) => [subject.id, subject]));
  const cutoff = now - 42 * DAY_MS;
  const recentAttempts = attempts.filter((attempt) => {
    if (!hasSelectedOption(attempt)) return false;
    const time = Date.parse(attempt.attempted_at);
    return Number.isFinite(time) && time >= cutoff && time <= now;
  });
  const previousAttempts = attempts.filter((attempt) => {
    if (!hasSelectedOption(attempt)) return false;
    const time = Date.parse(attempt.attempted_at);
    return Number.isFinite(time) && time >= cutoff - 42 * DAY_MS && time < cutoff;
  });

  const overall = { total: recentAttempts.length, correct: recentAttempts.filter((item) => item.is_correct).length };
  overall.accuracy = overall.total ? Math.round(overall.correct / overall.total * 100) : null;

  const bySubject = new Map();
  const byTopic = new Map();
  const weekly = new Map();
  const previousBySubject = new Map();
  for (const attempt of previousAttempts) {
    const question = questionById.get(attempt.question_id);
    const topic = topicById.get(attempt.topic_id || question?.topic_id);
    const subject = topic && subjectById.get(topic.subject_id);
    if (!subject) continue;
    const row = previousBySubject.get(subject.id) || { total: 0, correct: 0 };
    row.total += 1;
    if (attempt.is_correct) row.correct += 1;
    previousBySubject.set(subject.id, row);
  }
  const previousByTopic = new Map();
  for (const attempt of previousAttempts) {
    const question = questionById.get(attempt.question_id);
    const topic = topicById.get(attempt.topic_id || question?.topic_id);
    if (!topic) continue;
    const row = previousByTopic.get(topic.id) || { total: 0, correct: 0 };
    row.total += 1;
    if (attempt.is_correct) row.correct += 1;
    previousByTopic.set(topic.id, row);
  }
  for (const attempt of recentAttempts) {
    const question = questionById.get(attempt.question_id);
    const topic = topicById.get(attempt.topic_id || question?.topic_id);
    const subject = topic && subjectById.get(topic.subject_id);
    if (!subject) continue;
    const subjectRow = bySubject.get(subject.id) || { subjectId: subject.id, name: subject.name, block: subject.exam_block, weight: Number(subject.weight) === 2 ? 2 : 1, total: 0, correct: 0 };
    subjectRow.total += 1;
    if (attempt.is_correct) subjectRow.correct += 1;
    bySubject.set(subject.id, subjectRow);

    const topicRow = byTopic.get(topic.id) || { topicId: topic.id, title: topic.title, subjectName: subject.name, total: 0, correct: 0 };
    topicRow.total += 1;
    if (attempt.is_correct) topicRow.correct += 1;
    byTopic.set(topic.id, topicRow);

    const week = startOfWeek(Date.parse(attempt.attempted_at));
    const key = getLocalDateKey(week);
    const weekRow = weekly.get(key) || { week: key, total: 0, correct: 0 };
    weekRow.total += 1;
    if (attempt.is_correct) weekRow.correct += 1;
    weekly.set(key, weekRow);
  }

  const subjectsPerformance = [...bySubject.values()].map((row) => {
    const previous = previousBySubject.get(row.subjectId) || { total: 0, correct: 0 };
    const previousAccuracy = previous.total ? Math.round(previous.correct / previous.total * 100) : null;
    const accuracy = Math.round(row.correct / row.total * 100);
    return { ...row, accuracy, previousTotal: previous.total, previousAccuracy, accuracyDelta: previousAccuracy === null ? null : accuracy - previousAccuracy };
  }).sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
  const topicErrors = [...byTopic.values()].filter((row) => row.total >= 2 && row.correct < row.total)
    .map((row) => ({ ...row, errors: row.total - row.correct, errorRate: Math.round((row.total - row.correct) / row.total * 100) }))
    .sort((a, b) => b.errors - a.errors || b.errorRate - a.errorRate).slice(0, 5);
  const topicPerformance = [...byTopic.values()].map((row) => {
    const previous = previousByTopic.get(row.topicId) || { total: 0, correct: 0 };
    const previousAccuracy = previous.total ? Math.round(previous.correct / previous.total * 100) : null;
    const accuracy = Math.round(row.correct / row.total * 100);
    return { ...row, accuracy, previousTotal: previous.total, previousAccuracy, accuracyDelta: previousAccuracy === null ? null : accuracy - previousAccuracy };
  }).filter((row) => row.total >= 3).sort((a, b) => (a.accuracyDelta ?? 0) - (b.accuracyDelta ?? 0));

  const currentWeek = startOfWeek(now);
  const weeklyPerformance = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(currentWeek.getTime() - offset * 7 * 24 * 60 * 60 * 1000);
    const key = getLocalDateKey(date);
    const row = weekly.get(key) || { week: key, total: 0, correct: 0 };
    weeklyPerformance.push({ ...row, accuracy: row.total ? Math.round(row.correct / row.total * 100) : null });
  }

  const mockTrend = mockHistory.filter((item) => Number.isFinite(Number(item.weighted)) && Number(item.maxWeight) > 0 && Number.isFinite(Date.parse(item.date)))
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).slice(-8)
    .map((item) => {
      // weighted is the normalized score on a 0–10 scale; earnedWeight is the raw weighted points.
      // Older history records also stored earnedWeight, but this fallback preserves records without it.
      const hasEarnedWeight = item.earnedWeight !== null && item.earnedWeight !== undefined && item.earnedWeight !== '' && Number.isFinite(Number(item.earnedWeight));
      const earnedWeight = hasEarnedWeight ? Number(item.earnedWeight) : Number(item.weighted) * Number(item.maxWeight) / 10;
      return {
        date: item.date,
        earnedWeight,
        maxWeight: Number(item.maxWeight),
        score: Number(item.weighted),
        accuracy: Math.round(earnedWeight / Number(item.maxWeight) * 100),
      };
    });

  const recentSessions = sessions.filter((item) => {
    const time = Date.parse(item.started_at);
    return Number.isFinite(time) && time >= cutoff && time <= now;
  });
  const studySeconds = recentSessions.reduce((sum, item) => sum + Math.max(0, Number(item.duration_seconds) || 0), 0);
  const sessionTypes = recentSessions.reduce((acc, item) => {
    acc[item.session_type] = (acc[item.session_type] || 0) + 1;
    return acc;
  }, {});
  const previousSessions = sessions.filter((item) => {
    const time = Date.parse(item.started_at);
    return Number.isFinite(time) && time >= cutoff - 42 * DAY_MS && time < cutoff;
  });
  const previousStudySeconds = previousSessions.reduce((sum, item) => sum + Math.max(0, Number(item.duration_seconds) || 0), 0);
  const previousCorrect = previousAttempts.filter((item) => item.is_correct).length;
  const previousAccuracy = previousAttempts.length ? Math.round(previousCorrect / previousAttempts.length * 100) : null;

  return {
    overall,
    subjects: subjectsPerformance,
    topicErrors,
    topicPerformance,
    weekly: weeklyPerformance,
    mockTrend,
    study: { sessions: recentSessions.length, seconds: studySeconds, minutes: Math.round(studySeconds / 60), sessionTypes },
    hasAttemptData: recentAttempts.length > 0,
    comparison: {
      currentDays: 42,
      previousDays: 42,
      attemptsDelta: recentAttempts.length - previousAttempts.length,
      previousAttempts: previousAttempts.length,
      previousAccuracy,
      accuracyDelta: previousAccuracy === null || overall.accuracy === null ? null : overall.accuracy - previousAccuracy,
      studyMinutesDelta: Math.round((studySeconds - previousStudySeconds) / 60),
      previousStudyMinutes: Math.round(previousStudySeconds / 60),
      subjects: subjectsPerformance.map((row) => ({ subjectId: row.subjectId, name: row.name, previousAccuracy: row.previousAccuracy, accuracyDelta: row.accuracyDelta, previousTotal: row.previousTotal })),
    },
    mockComparison: (() => {
      const ordered = [...mockTrend];
      const current = ordered.at(-1);
      const previous = ordered.at(-2);
      return { current: current || null, previous: previous || null, scoreDelta: current && previous ? Math.round((current.score - previous.score) * 100) / 100 : null };
    })(),
    consistency: buildStudyConsistency({ sessions, attempts, restWeekdays, weeklyHourGoal, weeklyQuestionGoal, now }),
    studyTypes: summarizePomodoroStudyTypes(sessions, { now }),
  };
}
