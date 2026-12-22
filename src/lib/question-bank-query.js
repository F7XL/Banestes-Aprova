const QUESTION_COLUMNS = 'id,topic_id,prompt,options,correct_option,explanation,source_reference,difficulty';
const QUESTION_EXPLANATION_COLUMNS = 'id,option_explanations';

async function fetchAllPublishedQuestionRows(supabase, columns, { pageSize = 500 } = {}) {
  const safePageSize = Math.max(1, Math.floor(Number(pageSize) || 500));
  const rows = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('questions')
      .select(columns)
      .eq('is_published', true)
      .order('id', { ascending: true })
      .range(from, from + safePageSize - 1);

    if (error) return { data: null, error };
    const page = Array.isArray(data) ? data : [];
    rows.push(...page);
    if (page.length < safePageSize) break;
    from += safePageSize;
  }

  return { data: rows, error: null };
}

export function fetchAllPublishedQuestions(supabase, options) {
  return fetchAllPublishedQuestionRows(supabase, QUESTION_COLUMNS, options);
}

export function fetchAllPublishedQuestionExplanations(supabase, options) {
  return fetchAllPublishedQuestionRows(supabase, QUESTION_EXPLANATION_COLUMNS, options);
}
