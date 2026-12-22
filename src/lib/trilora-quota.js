export const TRILORA_DAILY_LIMIT = 5;

export function normalizeTriloraQuota(data) {
  const used = Math.max(0, Math.min(TRILORA_DAILY_LIMIT, Number(data?.used) || 0));
  const dailyLimit = TRILORA_DAILY_LIMIT;
  return {
    used,
    dailyLimit,
    remaining: Math.max(0, dailyLimit - used),
    resetsAt: data?.resets_at || null,
    timezone: data?.timezone || 'UTC',
  };
}

export function getTriloraQuotaPercent(used, dailyLimit = TRILORA_DAILY_LIMIT) {
  const safeLimit = Math.max(1, Number(dailyLimit) || TRILORA_DAILY_LIMIT);
  const safeUsed = Math.max(0, Math.min(safeLimit, Number(used) || 0));
  return Math.round((safeUsed / safeLimit) * 100);
}

export function formatTriloraQuotaReset(value) {
  if (!value) return 'na próxima virada do dia UTC';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'na próxima virada do dia UTC';
  return date.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'UTC',
  });
}
