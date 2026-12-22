const STUDY_SESSION_COLUMNS = 'id,started_at,ended_at,duration_seconds,session_type,subject_id,notes';

export async function fetchAllStudySessions(supabase, userId, { pageSize = 500 } = {}) {
  const safePageSize = Math.max(1, Math.floor(Number(pageSize) || 500));
  const rows = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('study_sessions')
      .select(STUDY_SESSION_COLUMNS)
      .eq('user_id', userId)
      .order('started_at', { ascending: false })
      .range(from, from + safePageSize - 1);

    if (error) return { data: null, error };
    const page = Array.isArray(data) ? data : [];
    rows.push(...page);
    if (page.length < safePageSize) break;
    from += safePageSize;
  }

  return { data: rows, error: null };
}

export function upsertStudySession(sessions, session) {
  if (!session?.id) return Array.isArray(sessions) ? sessions : [];
  const previous = Array.isArray(sessions) ? sessions : [];
  return [session, ...previous.filter((row) => row?.id !== session.id)];
}
