import { getLocalDateKey } from './local-date.js';
import { hasSelectedOption } from './attempt-utils.js';

const DAY_MS = 24 * 60 * 60 * 1000;
export const DEFAULT_REST_WEEKDAYS = Object.freeze([0]);
export const DEFAULT_WEEKLY_HOUR_GOAL = 10;
export const DEFAULT_WEEKLY_QUESTION_GOAL = 140;
export const STUDY_CONSISTENCY_STORAGE_PREFIX = 'trilora-study-consistency-';

function startOfLocalDay(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date;
}

function startOfWeek(timestamp) {
  const date = startOfLocalDay(timestamp);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
}

function shiftLocalDateKey(dateKey, days) {
  const [year, month, day] = String(dateKey).split('-').map(Number);
  const date = new Date(year, month - 1, day + days);
  return getLocalDateKey(date);
}

function weekdayFromDateKey(dateKey) {
  const [year, month, day] = String(dateKey).split('-').map(Number);
  return new Date(year, month - 1, day).getDay();
}

export function normalizeRestWeekdays(value) {
  const source = Array.isArray(value) ? value : DEFAULT_REST_WEEKDAYS;
  return [...new Set(source.map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))].sort((a, b) => a - b);
}

export function normalizeWeeklyGoals(value = {}) {
  const hours = Number(value.weeklyHourGoal);
  const questions = Number(value.weeklyQuestionGoal);
  return {
    weeklyHourGoal: Number.isFinite(hours) && hours > 0 ? Math.min(80, Math.round(hours * 10) / 10) : DEFAULT_WEEKLY_HOUR_GOAL,
    weeklyQuestionGoal: Number.isFinite(questions) && questions > 0 ? Math.min(2000, Math.round(questions)) : DEFAULT_WEEKLY_QUESTION_GOAL,
  };
}

export function readStudyConsistencyPreferences(storage, userId) {
  const fallback = {
    restWeekdays: [...DEFAULT_REST_WEEKDAYS],
    ...normalizeWeeklyGoals(),
  };
  if (!storage || !userId) return fallback;
  try {
    const raw = JSON.parse(storage.getItem(STUDY_CONSISTENCY_STORAGE_PREFIX + userId) || 'null');
    if (!raw || typeof raw !== 'object') return fallback;
    return {
      restWeekdays: normalizeRestWeekdays(raw.restWeekdays),
      ...normalizeWeeklyGoals(raw),
    };
  } catch {
    return fallback;
  }
}

export function writeStudyConsistencyPreferences(storage, userId, preferences) {
  if (!storage || !userId) return false;
  const next = {
    restWeekdays: normalizeRestWeekdays(preferences?.restWeekdays),
    ...normalizeWeeklyGoals(preferences),
  };
  try {
    storage.setItem(STUDY_CONSISTENCY_STORAGE_PREFIX + userId, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function collectStudyDateKeys({ sessions = [], attempts = [] } = {}) {
  const days = new Set();
  for (const session of Array.isArray(sessions) ? sessions : []) {
    const time = Date.parse(session?.started_at);
    if (Number.isFinite(time)) days.add(getLocalDateKey(time));
  }
  for (const attempt of Array.isArray(attempts) ? attempts : []) {
    if (!hasSelectedOption(attempt)) continue;
    const time = Date.parse(attempt?.attempted_at);
    if (Number.isFinite(time)) days.add(getLocalDateKey(time));
  }
  return days;
}

export function calculateStudyStreak({ sessions = [], attempts = [], restWeekdays = DEFAULT_REST_WEEKDAYS, now = Date.now() } = {}) {
  const studied = collectStudyDateKeys({ sessions, attempts });
  const rest = new Set(normalizeRestWeekdays(restWeekdays));
  const todayKey = getLocalDateKey(now);
  let cursor = todayKey;
  let streak = 0;
  let skippedRestDays = 0;

  if (!studied.has(todayKey)) {
    if (rest.has(weekdayFromDateKey(todayKey))) skippedRestDays += 1;
    cursor = shiftLocalDateKey(todayKey, -1);
  }

  for (let step = 0; step < 400; step += 1) {
    if (studied.has(cursor)) {
      streak += 1;
      cursor = shiftLocalDateKey(cursor, -1);
      continue;
    }
    if (rest.has(weekdayFromDateKey(cursor))) {
      skippedRestDays += 1;
      cursor = shiftLocalDateKey(cursor, -1);
      continue;
    }
    break;
  }

  return {
    streak,
    studiedToday: studied.has(todayKey),
    restToday: rest.has(weekdayFromDateKey(todayKey)),
    skippedRestDays,
    studiedDays: studied.size,
  };
}

export function calculateWeeklyStudyGoals({
  sessions = [],
  attempts = [],
  weeklyHourGoal = DEFAULT_WEEKLY_HOUR_GOAL,
  weeklyQuestionGoal = DEFAULT_WEEKLY_QUESTION_GOAL,
  now = Date.now(),
} = {}) {
  const goals = normalizeWeeklyGoals({ weeklyHourGoal, weeklyQuestionGoal });
  const weekStart = startOfWeek(now).getTime();
  const weekEnd = weekStart + 7 * DAY_MS;
  const seconds = (Array.isArray(sessions) ? sessions : []).reduce((sum, session) => {
    const time = Date.parse(session?.started_at);
    if (!Number.isFinite(time) || time < weekStart || time >= weekEnd || time > now) return sum;
    return sum + Math.max(0, Number(session.duration_seconds) || 0);
  }, 0);
  const questions = (Array.isArray(attempts) ? attempts : []).filter((attempt) => {
    if (!hasSelectedOption(attempt)) return false;
    const time = Date.parse(attempt?.attempted_at);
    return Number.isFinite(time) && time >= weekStart && time < weekEnd && time <= now;
  }).length;
  const hours = Math.round((seconds / 3600) * 10) / 10;
  return {
    weekStart: getLocalDateKey(weekStart),
    hours,
    seconds,
    questions,
    weeklyHourGoal: goals.weeklyHourGoal,
    weeklyQuestionGoal: goals.weeklyQuestionGoal,
    hourProgress: Math.min(100, Math.round((hours / goals.weeklyHourGoal) * 100)),
    questionProgress: Math.min(100, Math.round((questions / goals.weeklyQuestionGoal) * 100)),
  };
}

export function buildStudyConsistency({
  sessions = [],
  attempts = [],
  restWeekdays = DEFAULT_REST_WEEKDAYS,
  weeklyHourGoal = DEFAULT_WEEKLY_HOUR_GOAL,
  weeklyQuestionGoal = DEFAULT_WEEKLY_QUESTION_GOAL,
  now = Date.now(),
} = {}) {
  return {
    restWeekdays: normalizeRestWeekdays(restWeekdays),
    streak: calculateStudyStreak({ sessions, attempts, restWeekdays, now }),
    weekly: calculateWeeklyStudyGoals({ sessions, attempts, weeklyHourGoal, weeklyQuestionGoal, now }),
  };
}
