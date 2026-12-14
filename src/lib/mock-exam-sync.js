const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function mockExamOutboxKey(userId) {
  return `banestes-mock-sync-outbox-${userId}`;
}

export function readMockExamOutbox(storage, userId) {
  if (!userId) return [];
  try {
    const value = JSON.parse(storage?.getItem(mockExamOutboxKey(userId)) || '[]');
    return Array.isArray(value) ? value.filter((record) => record?.userId === userId) : [];
  } catch {
    return [];
  }
}

export function writeMockExamOutbox(storage, userId, records) {
  if (!userId || !storage || typeof storage.setItem !== 'function' || !Array.isArray(records)) return false;
  try {
    storage?.setItem(mockExamOutboxKey(userId), JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

export function createMockExamSyncRecord({ result, userId, startedAt, endedAt, durationSeconds, attempts }) {
  if (!result?.id || !userId || !Array.isArray(attempts)) {
    throw new TypeError('Dados insuficientes para preparar a sincronização do simulado.');
  }
  if (attempts.some((row) => row.user_id !== userId || !UUID_PATTERN.test(String(row.question_id || '')))) {
    throw new TypeError('As tentativas do simulado contêm usuário ou questão inválidos.');
  }
  return {
    id: result.id,
    userId,
    startedAt,
    attemptedAt: endedAt,
    result,
    sessionId: null,
    session: {
      user_id: userId,
      subject_id: null,
      started_at: startedAt,
      ended_at: endedAt,
      duration_seconds: durationSeconds,
      session_type: 'simulated_exam',
    },
    notes: {
      clientExamId: result.id,
      correct: result.correct,
      total: result.total,
      weighted: result.weighted,
      earnedWeight: result.earnedWeight,
      maxWeight: result.maxWeight,
      subjectBreakdown: result.subjectBreakdown,
    },
    attempts,
  };
}

export async function syncMockExamRecord({ supabase, record, onSessionPersisted = () => {} }) {
  if (!supabase || !record?.userId || !record?.id || !Array.isArray(record.attempts) || record.attempts.some((row) => row.user_id !== record.userId || !UUID_PATTERN.test(String(row.question_id || '')))) {
    throw new TypeError('Cliente ou registro do simulado inválido.');
  }

  const notes = JSON.stringify(record.notes);
  let sessionRow = null;

  if (record.sessionId) {
    const { data, error } = await supabase.from('study_sessions')
      .select('*')
      .eq('id', record.sessionId)
      .eq('user_id', record.userId)
      .maybeSingle();
    if (error) throw error;
    sessionRow = data;
  }

  if (!sessionRow) {
    const { data, error } = await supabase.from('study_sessions')
      .select('*')
      .eq('user_id', record.userId)
      .eq('session_type', 'simulated_exam')
      .eq('started_at', record.startedAt)
      .eq('notes', notes)
      .maybeSingle();
    if (error) throw error;
    sessionRow = data;
  }

  if (!sessionRow) {
    const { data, error } = await supabase.from('study_sessions')
      .insert({ ...record.session, notes })
      .select('*')
      .single();
    if (error) throw error;
    sessionRow = data;
  }

  if (!sessionRow?.id) throw new Error('A sessão do simulado não retornou um identificador.');
  const persistedRecord = { ...record, sessionId: sessionRow.id };
  await onSessionPersisted(persistedRecord, sessionRow);

  const questionIds = [...new Set(record.attempts.map((row) => row.question_id))];
  if (questionIds.length) {
    const { data, error } = await supabase.from('question_attempts')
      .select('question_id')
      .eq('user_id', record.userId)
      .eq('attempted_at', record.attemptedAt)
      .in('question_id', questionIds);
    if (error) throw error;

    const existingIds = new Set((data || []).map((row) => row.question_id));
    const missingAttempts = record.attempts.filter((row) => !existingIds.has(row.question_id));
    if (missingAttempts.length) {
      const { error: insertError } = await supabase.from('question_attempts').insert(missingAttempts);
      if (insertError) throw insertError;
    }
  }

  return { record: persistedRecord, sessionRow };
}
