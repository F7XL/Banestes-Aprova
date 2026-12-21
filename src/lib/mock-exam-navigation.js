export function buildMockQuestionNavigation(questions, answers = {}, currentIndex = -1) {
  return (Array.isArray(questions) ? questions : []).map((question, index) => {
    const selected = answers?.[index];
    const answered = Number.isInteger(selected) && selected >= 0 && selected <= 4;
    return {
      index,
      number: index + 1,
      questionId: question?.id ?? null,
      subjectName: question?.subjectName || 'Disciplina não identificada',
      answered,
      current: index === currentIndex,
      status: index === currentIndex ? 'current' : answered ? 'answered' : 'unanswered',
      ariaLabel: `Questão ${index + 1}, ${answered ? 'respondida' : 'em branco'}${index === currentIndex ? ', atual' : ''}`,
    };
  });
}

export function summarizeMockQuestionNavigation(items) {
  const rows = Array.isArray(items) ? items : [];
  const answered = rows.filter((item) => item.answered).length;
  return {
    total: rows.length,
    answered,
    unanswered: Math.max(0, rows.length - answered),
    progress: rows.length ? Math.round((answered / rows.length) * 100) : 0,
  };
}
