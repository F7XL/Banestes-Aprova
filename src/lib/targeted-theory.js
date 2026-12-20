const STOP_WORDS = new Set([
  'para', 'com', 'uma', 'uns', 'das', 'dos', 'que', 'qual', 'quais', 'como',
  'quando', 'onde', 'sobre', 'entre', 'pela', 'pelo', 'mais', 'menos', 'apenas',
  'deve', 'devem', 'ser', 'sao', 'foi', 'seria', 'este', 'esta', 'isso', 'essa',
  'esse', 'aquela', 'aquele', 'cada', 'todo', 'toda', 'todos', 'todas',
  'alternativa', 'questao', 'questões', 'assinale', 'correta', 'incorreta',
]);

function tokenize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .match(/[a-z0-9]{3,}/g) || [];
}

function meaningfulTokens(value) {
  return new Set(tokenize(value).filter((token) => !STOP_WORDS.has(token)));
}

/**
 * Ranks lesson sections using vocabulary from the diagnostic questions the
 * learner missed. It only reorders existing material; it never invents content.
 */
export function rankLessonSections(lesson, diagnosticQuestions = [], answers = {}) {
  const sections = Array.isArray(lesson?.sections) ? lesson.sections : [];
  const diagnosticItems = Array.isArray(diagnosticQuestions) ? diagnosticQuestions : [];
  const missedQuestions = diagnosticItems.filter((question, index) => {
    return Number.isInteger(question?.correct)
      && Object.prototype.hasOwnProperty.call(answers, index)
      && Number.isInteger(answers[index])
      && answers[index] !== question.correct;
  });

  if (!missedQuestions.length) {
    return {
      sections: sections.map((section, index) => ({
        index,
        title: section[0],
        content: section[1],
        score: 0,
      })),
      missedCount: 0,
      focusedCount: 0,
    };
  }

  const missedTokens = new Set();
  for (const question of missedQuestions) {
    for (const token of meaningfulTokens(question.text)) missedTokens.add(token);
    for (const token of meaningfulTokens(question.explanation)) missedTokens.add(token);
  }

  const ranked = sections.map((section, index) => {
    const titleTokens = meaningfulTokens(section[0]);
    const contentTokens = meaningfulTokens(section[1]);
    let score = 0;
    for (const token of missedTokens) {
      if (titleTokens.has(token)) score += 3;
      if (contentTokens.has(token)) score += 1;
    }
    return { index, title: section[0], content: section[1], score };
  });

  ranked.sort((a, b) => b.score - a.score || a.index - b.index);
  return {
    sections: ranked,
    missedCount: missedQuestions.length,
    focusedCount: ranked.filter((section) => section.score > 0).length,
  };
}
