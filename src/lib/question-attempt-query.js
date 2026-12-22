const QUESTION_ATTEMPT_COLUMNS = 'user_id,question_id,selected_option,is_correct,attempted_at,time_spent_seconds';

export async function fetchAllQuestionAttempts(supabase, userId, { pageSize = 500 } = {}) {
  const safePageSize = Math.max(1, Math.floor(Number(pageSize) || 500));
  const rows = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('question_attempts')
      .select(QUESTION_ATTEMPT_COLUMNS)
      .eq('user_id', userId)
      .order('attempted_at', { ascending: false })
      .range(from, from + safePageSize - 1);

    if (error) return { data: null, error };
    const page = Array.isArray(data) ? data : [];
    rows.push(...page);
    if (page.length < safePageSize) break;
    from += safePageSize;
  }

  return { data: rows, error: null };
}
