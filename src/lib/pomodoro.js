import { getLocalDateKey } from './local-date.js';

export const POMODORO_DURATIONS = Object.freeze({ focus: 25 * 60 * 1000, short: 5 * 60 * 1000, long: 15 * 60 * 1000 });
export const POMODORO_STORAGE_VERSION = 2;
export const POMODORO_SESSION_TYPES = Object.freeze(['study', 'pomodoro_focus']);
export const POMODORO_STUDY_TYPES = Object.freeze(['teoria', 'questoes', 'revisao']);
export const POMODORO_STUDY_TYPE_LABELS = Object.freeze({
  teoria: 'Teoria',
  questoes: 'Questões',
  revisao: 'Revisão',
});
const PHASES = new Set(Object.keys(POMODORO_DURATIONS));

export function normalizePomodoroStudyType(value) {
  return POMODORO_STUDY_TYPES.includes(value) ? value : 'teoria';
}

export function parsePomodoroNotes(notes) {
  try {
    const parsed = typeof notes === 'string' ? JSON.parse(notes || '{}') : (notes || {});
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function getPomodoroStudyType(row) {
  if (!row) return null;
  const notes = parsePomodoroNotes(row.notes);
  if (notes.studyType) return normalizePomodoroStudyType(notes.studyType);
  if (row.studyType) return normalizePomodoroStudyType(row.studyType);
  return isPomodoroSession(row) ? 'teoria' : null;
}

export function buildPomodoroSessionNotes({ subjectName = 'Estudo geral', studyType = 'teoria', focusMinutes = 25 } = {}) {
  return JSON.stringify({
    source: 'pomodoro',
    subjectName,
    focusMinutes,
    studyType: normalizePomodoroStudyType(studyType),
  });
}

export function summarizePomodoroStudyTypes(sessions = [], { now = Date.now(), windowDays = 42 } = {}) {
  const cutoff = now - windowDays * 24 * 60 * 60 * 1000;
  const totals = { teoria: 0, questoes: 0, revisao: 0 };
  for (const row of Array.isArray(sessions) ? sessions : []) {
    if (!isPomodoroSession(row)) continue;
    const time = Date.parse(row.started_at);
    if (!Number.isFinite(time) || time < cutoff || time > now) continue;
    const type = getPomodoroStudyType(row) || 'teoria';
    totals[type] += Math.max(0, Number(row.duration_seconds) || 0);
  }
  const seconds = totals.teoria + totals.questoes + totals.revisao;
  const percent = (value) => (seconds ? Math.round((value / seconds) * 100) : 0);
  return {
    seconds,
    minutes: Math.round(seconds / 60),
    types: POMODORO_STUDY_TYPES.map((id) => ({
      id,
      label: POMODORO_STUDY_TYPE_LABELS[id],
      seconds: totals[id],
      minutes: Math.round(totals[id] / 60),
      percent: percent(totals[id]),
    })),
  };
}

export function createPomodoroState() {
  return { version: POMODORO_STORAGE_VERSION, phase: 'focus', remainingMs: POMODORO_DURATIONS.focus, running: false, endsAt: null, focusStartedAt: null, cycles: 0, studyType: 'teoria' };
}

export function normalizePomodoroState(value, now = Date.now()) {
  if (!value || value.version !== POMODORO_STORAGE_VERSION || !PHASES.has(value.phase)) return createPomodoroState();
  const duration = POMODORO_DURATIONS[value.phase];
  const rawRemaining = Number(value.remainingMs);
  if (!Number.isFinite(rawRemaining) || rawRemaining < 0 || rawRemaining > duration) return createPomodoroState();
  const cycles = Number.isSafeInteger(value.cycles) && value.cycles >= 0 ? value.cycles : 0;
  if (value.running) {
    const endsAt = Number(value.endsAt);
    if (!Number.isFinite(endsAt) || endsAt <= now) {
      return { version: POMODORO_STORAGE_VERSION, phase: value.phase, remainingMs: 0, running: true, endsAt: now, focusStartedAt: value.focusStartedAt || null, cycles, studyType: normalizePomodoroStudyType(value.studyType) };
    }
    return { version: POMODORO_STORAGE_VERSION, phase: value.phase, remainingMs: Math.min(duration, Math.max(0, endsAt - now)), running: true, endsAt, focusStartedAt: value.focusStartedAt || null, cycles, studyType: normalizePomodoroStudyType(value.studyType) };
  }
  return { version: POMODORO_STORAGE_VERSION, phase: value.phase, remainingMs: rawRemaining, running: false, endsAt: null, focusStartedAt: value.focusStartedAt || null, cycles, studyType: normalizePomodoroStudyType(value.studyType) };
}

export function getPomodoroRemainingMs(state, now = Date.now()) {
  if (state.running && Number.isFinite(Number(state.endsAt))) return Math.max(0, Number(state.endsAt) - now);
  return Math.max(0, Number(state.remainingMs) || 0);
}

export function formatPomodoroTime(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

export function isPomodoroSession(row) {
  if (!row) return false;
  if (row.session_type === 'pomodoro_focus') return true;
  if (row.session_type !== 'study') return false;
  try { return JSON.parse(row.notes || '{}').source === 'pomodoro'; } catch { return false; }
}

export function getDailyFocusMinutes(sessions = [], localSessions = [], now = Date.now()) {
  const dateKey = getLocalDateKey(now);
  const cloud = sessions.filter((row) => isPomodoroSession(row) && row.started_at && getLocalDateKey(row.started_at) === dateKey)
    .reduce((sum, row) => sum + Math.max(0, Number(row.duration_seconds) || 0), 0) / 60;
  const unsynced = localSessions.filter((row) => !row.synced && row.date && getLocalDateKey(row.date) === dateKey)
    .reduce((sum, row) => sum + Math.max(0, Number(row.minutes) || 0), 0);
  return Math.round(cloud + unsynced);
}

export function clampPomodoroPosition(position, viewport, widget, margin = 8) {
  const maxX = Math.max(margin, Number(viewport.width) - Number(widget.width) - margin);
  const maxY = Math.max(margin, Number(viewport.height) - Number(widget.height) - margin);
  return {
    x: Math.min(maxX, Math.max(margin, Number(position.x) || margin)),
    y: Math.min(maxY, Math.max(margin, Number(position.y) || margin)),
  };
}

export function getPendingPomodoroSessions(history = []) {
  return (Array.isArray(history) ? history : []).filter((row) => row && row.synced !== true && row.id && (row.endedAt || row.date));
}

export function mergeStudySessionRows(current = [], next) {
  if (!next?.id) return Array.isArray(current) ? current : [];
  const identity = next.client_session_id || next.id;
  const existing = Array.isArray(current) ? current : [];
  return [next, ...existing.filter((row) =>
    row?.id !== next.id
    && row?.id !== identity
    && (!next.client_session_id || row?.client_session_id !== next.client_session_id)
  )];
}

export function getPomodoroSessionTimes(row) {
  if (!row) return null;
  const endedAt = row.endedAt || row.date;
  const endTime = Date.parse(endedAt);
  if (!Number.isFinite(endTime)) return null;
  const candidateStart = row.startedAt;
  const startTime = Date.parse(candidateStart);
  const startedAt = Number.isFinite(startTime) && startTime <= endTime
    ? new Date(startTime).toISOString()
    : new Date(endTime - POMODORO_DURATIONS.focus).toISOString();
  return { startedAt, endedAt: new Date(endTime).toISOString() };
}