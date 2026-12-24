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
    result: { ...result },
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
      topicBreakdown: result.topicBreakdown || [],
      questionTimings: result.questionTimings || [],
      averageSecondsPerQuestion: result.averageSecondsPerQuestion ?? null,
      timedQuestionCount: result.timedQuestionCount ?? null,
    },
    attempts: attempts.map((row) => ({ ...row })),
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
    // Keep session lookup filters compact: serialized exam notes can exceed gateway header limits.
    const { data, error } = await supabase.from('study_sessions')
      .select('id,user_id,started_at,ended_at,duration_seconds,session_type,notes')
      .eq('user_id', record.userId)
      .eq('session_type', 'simulated_exam')
      .eq('started_at', record.startedAt)
      .limit(5);
    if (error) throw error;
    sessionRow = (data || []).find((candidate) => {
      try {
        const candidateNotes = typeof candidate.notes === 'string' ? JSON.parse(candidate.notes) : candidate.notes;
        return candidateNotes?.clientExamId === record.id;
      } catch {
        return false;
      }
    }) || null;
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
      .select('question_id,attempted_at,selected_option,is_correct,time_spent_seconds')
      .eq('user_id', record.userId)
      .eq('attempted_at', record.attemptedAt)
      .in('question_id', questionIds);
    if (error) throw error;

    const existingByQuestion = new Map();
    for (const row of data || []) {
      const rows = existingByQuestion.get(row.question_id) || [];
      rows.push(row);
      existingByQuestion.set(row.question_id, rows);
    }
    const sameAttempt = (existing, incoming) =>
      existing.attempted_at === incoming.attempted_at &&
      (existing.selected_option ?? null) === (incoming.selected_option ?? null) &&
      Boolean(existing.is_correct) === Boolean(incoming.is_correct) &&
      Number(existing.time_spent_seconds || 0) === Number(incoming.time_spent_seconds || 0);
    const conflicts = record.attempts.filter((row) =>
      (existingByQuestion.get(row.question_id) || []).some((existing) => !sameAttempt(existing, row))
    );
    if (conflicts.length) throw new Error('Já existe uma tentativa para esta questão e horário com dados diferentes. A fila foi preservada para revisão.');
    const missingAttempts = record.attempts.filter((row) => !existingByQuestion.has(row.question_id));
    if (missingAttempts.length) {
      const { error: insertError } = await supabase.from('question_attempts').insert(missingAttempts);
      if (insertError) throw insertError;
    }
  }

  return { record: persistedRecord, sessionRow };
}
