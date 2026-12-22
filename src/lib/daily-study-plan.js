function validAccuracy(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : null;
}

function subjectWeight(subject, blueprint) {
  const spec = blueprint.find((item) => item.name === subject?.name);
  return spec ? spec.count * spec.weight : (subject?.exam_block === 'specific' ? 2 : 1);
}

function taskForTopic(topic, subject, performance, mastery, dueReview, completed, errorCount = 0) {
  if (dueReview) {
    const accuracy = validAccuracy(dueReview.accuracy);
    return {
      id: `review:${topic.id}`, topicId: topic.id, subjectId: topic.subject_id,
      topicTitle: topic.title, subjectName: subject?.name || 'Disciplina',
      type: 'review', label: 'Revisão vencida', durationMinutes: 20,
      priority: 1000 + Math.min(30, Math.max(0, Number(dueReview.overdueDays) || 0)) * 1.5
        + (accuracy === null ? 0 : (100 - accuracy) * 0.2)
        + Math.max(0, Number(dueReview.lapses) || 0) * 3,
      reason: `Vencida há ${Math.max(0, Number(dueReview.overdueDays) || 0)} dia(s)${accuracy === null ? '' : ` · ${accuracy}% de acertos`}. Faça uma avaliação para recalcular o próximo intervalo.`,
    };
  }

  const accuracy = validAccuracy(mastery?.weightedAccuracy ?? performance?.accuracy);
  const total = Number(performance?.total) || Number(mastery?.total) || 0;
  const errors = Math.max(0, (Number(performance?.total) || 0) - (Number(performance?.correct) || 0));
  const hasEvaluableSample = Number(mastery?.total) >= 3 && Number(mastery?.uniqueQuestions) >= 2;
  if (mastery?.level === 'weak' || (hasEvaluableSample && errorCount >= 2) || (hasEvaluableSample && total >= 3 && accuracy !== null && accuracy < 55)) {
    return {
      id: `weak:${topic.id}`, topicId: topic.id, subjectId: topic.subject_id,
      topicTitle: topic.title, subjectName: subject?.name || 'Disciplina',
      type: 'weak', label: 'Reforço prioritário', durationMinutes: 30,
      priority: 500 + (accuracy === null ? 0 : (55 - accuracy) * 0.5) + Math.min(errors, 10) + Math.min(errorCount, 10) * 2,
      reason: `Desempenho abaixo do esperado${accuracy === null ? '' : ` (${accuracy}% ponderado)`}${errorCount ? ` · ${errorCount} erros no caderno` : ''}. Retome a teoria e pratique questões.`,
    };
  }
  if (mastery?.level === 'developing' || errorCount > 0 || (total > 0 && accuracy !== null && accuracy < 80)) {
    return {
      id: `reinforce:${topic.id}`, topicId: topic.id, subjectId: topic.subject_id,
      topicTitle: topic.title, subjectName: subject?.name || 'Disciplina',
      type: 'reinforce', label: 'Consolidar', durationMinutes: 25,
      priority: 300 + (accuracy === null ? 0 : (80 - accuracy) * 0.35) + Math.min(errorCount, 10) * 2,
      reason: `Consolide o assunto com prática ativa${accuracy === null ? '' : `; aproveitamento atual de ${accuracy}%`}${errorCount ? ` · ${errorCount} erros no caderno` : ''}.`,
    };
  }
  if (!completed[topic.id] || mastery?.level === 'insufficient' || total === 0) {
    return {
      id: `new:${topic.id}`, topicId: topic.id, subjectId: topic.subject_id,
      topicTitle: topic.title, subjectName: subject?.name || 'Disciplina',
      type: 'new', label: 'Conteúdo novo', durationMinutes: 30,
      priority: 150 + (subject?.exam_block === 'specific' ? 5 : 0),
      reason: total === 0 ? 'Ainda não há respostas suficientes. Comece pelo diagnóstico, depois avance para teoria e prática.' : 'Amplie a amostra de questões para avaliar seu domínio com mais segurança.',
    };
  }
  if (accuracy !== null && accuracy < 95) {
    return {
      id: `maintain:${topic.id}`, topicId: topic.id, subjectId: topic.subject_id,
      topicTitle: topic.title, subjectName: subject?.name || 'Disciplina',
      type: 'maintain', label: 'Manutenção', durationMinutes: 20,
      priority: 40,
      reason: 'Mantenha a consistência com uma rodada curta de questões.',
    };
  }
  return null;
}

export function buildDailyStudyPlan({
  topics = [], subjects = [], performanceByTopic = {}, masteryTopics = [],
  dueReviews = [], completed = {}, completedTaskIds = [], errorCountsByTopic = {}, maxDailyMinutes = 90,
  blueprint = [], limit = 12,
} = {}) {
  const capacity = Math.max(15, Math.min(600, Number(maxDailyMinutes) || 90));
  const masteryByTopic = new Map(masteryTopics.map((item) => [item.topicId, item]));
  const subjectById = new Map(subjects.map((item) => [item.id, item]));
  const dueByTopic = new Map(dueReviews.map((item) => [item.topicId, item]));
  const candidates = topics.flatMap((topic) => {
    if (!topic?.id || !topic?.subject_id || /conteúdo programático do edital/i.test(topic.title || '')) return [];
    const task = taskForTopic(topic, subjectById.get(topic.subject_id),
      performanceByTopic[topic.id], masteryByTopic.get(topic.id), dueByTopic.get(topic.id), completed, Number(errorCountsByTopic[topic.id]) || 0);
    const subject = subjectById.get(topic.subject_id);
    const spec = blueprint.find((item) => item.name === subject?.name);
    return task ? [{ ...task, subjectWeight: subjectWeight(subject, blueprint), examBlock: subject?.exam_block || 'general', examQuestionCount: spec?.count ?? null }] : [];
  }).filter((task) => !completedTaskIds.includes(task.id));

  const bySubject = new Map();
  for (const task of candidates) {
    const list = bySubject.get(task.subjectId) || [];
    list.push(task);
    bySubject.set(task.subjectId, list);
  }
  for (const list of bySubject.values()) {
    list.sort((a, b) => b.priority - a.priority || a.topicTitle.localeCompare(b.topicTitle, 'pt-BR'));
  }

  const orderedSubjects = [...bySubject.keys()].sort((a, b) =>
    (subjectById.get(b)?.exam_block === 'specific' ? 2 : 1) -
    (subjectById.get(a)?.exam_block === 'specific' ? 2 : 1) ||
    String(subjectById.get(a)?.name || '').localeCompare(String(subjectById.get(b)?.name || ''), 'pt-BR')
  );
  const selected = [];
  let usedMinutes = 0;
  let lastSubjectId = null;
  while (selected.length < limit && orderedSubjects.length) {
    const available = orderedSubjects.map((id) => bySubject.get(id)?.[0]).filter(Boolean);
    if (!available.length) break;
    const ranked = [...available].sort((a, b) => {
      const scoreA = a.priority + Math.log2(Math.max(1, a.subjectWeight)) * 2 - (a.subjectId === lastSubjectId ? 400 : 0);
      const scoreB = b.priority + Math.log2(Math.max(1, b.subjectWeight)) * 2 - (b.subjectId === lastSubjectId ? 400 : 0);
      return scoreB - scoreA || a.topicTitle.localeCompare(b.topicTitle, 'pt-BR');
    });
    let chosen = ranked.find((task) => usedMinutes + task.durationMinutes <= capacity);
    if (!chosen) break;
    selected.push({ ...chosen, order: selected.length + 1 });
    usedMinutes += chosen.durationMinutes;
    bySubject.get(chosen.subjectId).shift();
    lastSubjectId = chosen.subjectId;
    for (let index = orderedSubjects.length - 1; index >= 0; index -= 1) {
      if (!bySubject.get(orderedSubjects[index])?.length) orderedSubjects.splice(index, 1);
    }
  }

  const dueCount = dueReviews.filter((item) => !completedTaskIds.includes(`review:${item.topicId}`)).length;
  return {
    tasks: selected,
    capacityMinutes: capacity,
    plannedMinutes: usedMinutes,
    remainingMinutes: Math.max(0, capacity - usedMinutes),
    dueReviewCount: dueCount,
    availableTopics: candidates.length,
    isEmpty: selected.length === 0,
  };
}
