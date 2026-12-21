function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

export function buildPerformanceInsights({ dashboard, masteryMap } = {}) {
  const overall = dashboard?.overall || { total: 0, correct: 0, accuracy: null };
  const mockTrend = Array.isArray(dashboard?.mockTrend) ? dashboard.mockTrend : [];
  const masteryTopics = Array.isArray(masteryMap?.topics) ? masteryMap.topics : [];
  const evaluated = masteryTopics.filter((topic) => Number(topic.total) >= 3 && Number(topic.uniqueQuestions) >= 2);
  const mastered = evaluated.filter((topic) => topic.level === 'mastered').length;
  const weak = evaluated.filter((topic) => topic.level === 'weak').length;
  const recentMock = mockTrend.at(-1) || null;
  const components = [];
  if (overall.accuracy !== null && overall.total > 0) components.push({ key: 'questions', label: 'Questões recentes', score: clampPercent(overall.accuracy), weight: 0.45, evidence: overall.total + ' respostas' });
  if (recentMock) components.push({ key: 'mock', label: 'Último simulado', score: clampPercent(Number(recentMock.score) * 10), weight: 0.35, evidence: Number(recentMock.score).toFixed(2) + '/10' });
  if (evaluated.length) components.push({ key: 'mastery', label: 'Domínio dos tópicos', score: clampPercent(mastered / evaluated.length * 100), weight: 0.20, evidence: mastered + '/' + evaluated.length + ' tópicos dominados' });
  const totalWeight = components.reduce((sum, item) => sum + item.weight, 0);
  const score = totalWeight ? Math.round(components.reduce((sum, item) => sum + item.score * item.weight, 0) / totalWeight) : null;
  const mockCount = mockTrend.length;
  const confidence = overall.total >= 80 && mockCount >= 2 && evaluated.length >= 10
    ? { level: 'high', label: 'Alta' }
    : overall.total >= 30 && (mockCount >= 1 || evaluated.length >= 5)
      ? { level: 'medium', label: 'Média' }
      : { level: 'low', label: 'Baixa' };

  const subjectAlerts = (dashboard?.subjects || [])
    .filter((subject) => subject.total >= 3)
    .map((subject) => ({
      ...subject,
      delta: subject.accuracyDelta,
      trend: subject.accuracyDelta === null ? 'new' : subject.accuracyDelta >= 5 ? 'up' : subject.accuracyDelta <= -5 ? 'down' : 'stable',
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);

  const signals = [];
  if (overall.total === 0 && mockCount === 0) {
    signals.push({ type: 'info', title: 'Comece a construir seu histórico', detail: 'Resolva questões e finalize um simulado para que a Trilora consiga medir sua evolução.' });
  } else if (overall.total < 30) {
    signals.push({ type: 'info', title: 'Amostra ainda pequena', detail: 'Você tem ' + overall.total + ' respostas recentes. Amplie a prática antes de tirar conclusões sobre seu nível.' });
  }
  if (dashboard?.comparison?.accuracyDelta !== null && dashboard?.comparison?.accuracyDelta !== undefined) {
    const delta = dashboard.comparison.accuracyDelta;
    signals.push({
      type: delta >= 5 ? 'positive' : delta <= -5 ? 'warning' : 'neutral',
      title: delta >= 5 ? 'Aproveitamento em alta' : delta <= -5 ? 'Aproveitamento em queda' : 'Aproveitamento estável',
      detail: 'Variação de ' + (delta > 0 ? '+' : '') + delta + ' pontos percentuais em relação aos 42 dias anteriores.',
    });
  }
  if (weak > 0) signals.push({ type: 'warning', title: weak + ' tópico(s) precisam de reforço', detail: 'Priorize esses assuntos no plano diário e acompanhe se os próximos resultados melhoram.' });
  if (masteryMap?.totalTopics > 0 && evaluated.length < masteryMap.totalTopics) {
    signals.push({ type: 'info', title: 'Há tópicos sem evidência suficiente', detail: (masteryMap.totalTopics - evaluated.length) + ' tópicos ainda não atingiram 3 respostas em pelo menos 2 questões diferentes.' });
  }
  if (recentMock && mockTrend.length >= 2) {
    const previous = mockTrend.at(-2);
    const delta = Number(recentMock.score) - Number(previous.score);
    if (Math.abs(delta) >= 0.25) signals.push({ type: delta > 0 ? 'positive' : 'warning', title: delta > 0 ? 'Nota do simulado melhorou' : 'Nota do simulado caiu', detail: 'Variação de ' + (delta > 0 ? '+' : '') + delta.toFixed(2) + ' ponto(s) em relação ao simulado anterior.' });
  }
  return {
    readiness: { score, confidence, components, label: score === null ? 'Aguardando dados' : score >= 80 ? 'Desempenho consistente' : score >= 60 ? 'Em consolidação' : 'Precisa de reforço', disclaimer: 'Indicador interno de acompanhamento; não representa probabilidade de aprovação nem nota prevista na prova.' },
    summary: { evaluatedTopics: evaluated.length, totalTopics: masteryMap?.totalTopics || 0, mastered, weak, coverage: masteryMap?.totalTopics ? Math.round(evaluated.length / masteryMap.totalTopics * 100) : 0 },
    subjectAlerts,
    signals,
  };
}
