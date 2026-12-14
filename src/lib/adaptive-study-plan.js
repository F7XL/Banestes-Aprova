const DAY_MS = 24 * 60 * 60 * 1000;

function localDayStart(value) {
  const date = value instanceof Date ? new Date(value) : new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function calculateAdaptiveStudyPlan({
  targetHours = 63,
  maxDailyMinutes = 120,
  sessions = [],
  today = new Date(),
  deadline = '2027-01-23',
  startDate = '2026-12-13',
} = {}) {
  const todayStart = localDayStart(today);
  const deadlineStart = localDayStart(deadline + 'T12:00:00');
  const start = localDayStart(startDate + 'T12:00:00');
  const safeTarget = Math.max(0, Number(targetHours) || 0);
  const safeMaxMinutes = Math.max(1, Number(maxDailyMinutes) || 120);
  const daysRemaining = Math.max(0, Math.floor((deadlineStart - todayStart) / DAY_MS) + 1);
  const validSessions = sessions.filter((session) => {
    if (session.session_type !== 'study') return false;
    const startedAt = Date.parse(session.started_at || '');
    return Number.isFinite(startedAt) && startedAt >= start.getTime() && startedAt < todayStart.getTime() + DAY_MS;
  });
  const studiedSeconds = validSessions.reduce((sum, session) => sum + Math.max(0, Number(session.duration_seconds) || 0), 0);
  const studiedHours = studiedSeconds / 3600;
  const remainingHours = Math.max(0, safeTarget - studiedHours);
  const capacityHours = daysRemaining * safeMaxMinutes / 60;
  const requiredMinutesPerDay = daysRemaining ? Math.ceil(remainingHours * 60 / daysRemaining) : 0;
  const feasible = remainingHours <= capacityHours + 1e-9;
  const dailyTargetMinutes = Math.min(safeMaxMinutes, requiredMinutesPerDay);
  const projectedHoursAtLimit = studiedHours + capacityHours;

  return {
    targetHours: safeTarget,
    studiedHours: Math.round(studiedHours * 100) / 100,
    remainingHours: Math.round(remainingHours * 100) / 100,
    daysRemaining,
    maxDailyMinutes: safeMaxMinutes,
    capacityHours: Math.round(capacityHours * 100) / 100,
    requiredMinutesPerDay,
    dailyTargetMinutes,
    feasible,
    deficitHours: Math.max(0, Math.round((remainingHours - capacityHours) * 100) / 100),
    projectedHoursAtLimit: Math.round(projectedHoursAtLimit * 100) / 100,
    deadline: dateKey(deadlineStart),
    startDate: dateKey(start),
  };
}

export function calculateAdaptiveDailyCapacity({ sessions = [], today = new Date(), defaultMinutes = 120, windowDays = 7 } = {}) {
  const todayStart = localDayStart(today);
  const firstDay = new Date(todayStart);
  firstDay.setDate(firstDay.getDate() - Math.max(1, Number(windowDays) || 7) + 1);
  const totalsByDay = new Map();
  for (const session of sessions) {
    if (session.session_type !== 'study') continue;
    const startedAt = new Date(session.started_at || '');
    if (!Number.isFinite(startedAt.getTime()) || startedAt < firstDay || startedAt >= todayStart) continue;
    const key = dateKey(localDayStart(startedAt));
    totalsByDay.set(key, (totalsByDay.get(key) || 0) + Math.max(0, Number(session.duration_seconds) || 0));
  }
  const activeDays = [...totalsByDay.values()].filter(seconds => seconds > 0);
  if (!activeDays.length) return Math.max(30, Number(defaultMinutes) || 120);
  const averageMinutes = activeDays.reduce((sum, seconds) => sum + seconds / 60, 0) / activeDays.length;
  const roundedCapacity = Math.ceil(averageMinutes / 15) * 15;
  return Math.max(30, Number(defaultMinutes) || 120, Math.min(600, roundedCapacity));
}

export function calculateAdaptiveTargetHours({ sessions = [], today = new Date(), maxDailyMinutes = 120, deadline = '2027-01-23', startDate = '2026-12-13' } = {}) {
  const todayStart = localDayStart(today);
  const deadlineStart = localDayStart(deadline + 'T12:00:00');
  const start = localDayStart(startDate + 'T12:00:00');
  const daysRemaining = Math.max(0, Math.floor((deadlineStart - todayStart) / DAY_MS) + 1);
  let studiedSeconds = 0;
  let todaySeconds = 0;
  for (const session of sessions) {
    if (session.session_type !== 'study') continue;
    const startedAt = new Date(session.started_at || '');
    if (!Number.isFinite(startedAt.getTime()) || startedAt < start || startedAt >= todayStart.getTime() + DAY_MS) continue;
    const seconds = Math.max(0, Number(session.duration_seconds) || 0);
    studiedSeconds += seconds;
    if (dateKey(localDayStart(startedAt)) === dateKey(todayStart)) todaySeconds += seconds;
  }
  const studiedHours = studiedSeconds / 3600;
  const remainingTodayMinutes = Math.max(0, maxDailyMinutes - todaySeconds / 60);
  const futureDays = Math.max(0, daysRemaining - 1);
  const futureHours = (remainingTodayMinutes + futureDays * maxDailyMinutes) / 60;
  return Math.round((studiedHours + futureHours) * 100) / 100;
}


/** Resolves the selected capacity mode without self-referencing derived state. */
export function resolveAdaptiveDailyCapacity({ mode = 'auto', automaticMinutes = 120, manualMinutes = 120, fallbackMinutes = 120 } = {}) {
  const normalize = (value, fallback) => {
    const numeric = Number(value);
    const safe = Number.isFinite(numeric) && numeric > 0 ? numeric : fallback;
    return Math.max(30, Math.min(600, safe));
  };
  return mode === 'manual'
    ? normalize(manualMinutes, normalize(fallbackMinutes, 120))
    : normalize(automaticMinutes, normalize(fallbackMinutes, 120));
}
