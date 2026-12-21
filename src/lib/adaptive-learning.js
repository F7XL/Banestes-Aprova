const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];
const DIFFICULTY_LABEL = { easy: 'fácil', medium: 'média', hard: 'difícil' };

export function buildAdaptiveLearningPlan({ diagnosticQuestions = [], diagnosticAnswers = {}, mastery = null } = {}) {
  const questions = Array.isArray(diagnosticQuestions) ? diagnosticQuestions : [];
  const answers = diagnosticAnswers && typeof diagnosticAnswers === 'object' ? diagnosticAnswers : {};
  const answered = questions.filter((_, index) => Number.isInteger(answers[index]));
  let correct = 0;
  questions.forEach((question, index) => { if (Number.isInteger(answers[index]) && answers[index] === question.correct) correct += 1; });
  const accuracy = answered.length ? Math.round(correct / answered.length * 100) : null;
  const weakMastery = mastery?.level === 'weak';
  const mastered = mastery?.level === 'mastered';
  let profile = 'consolidation';
  if (weakMastery || (accuracy !== null && accuracy < 40)) profile = 'foundation';
  else if (mastered || (accuracy !== null && accuracy >= 80)) profile = 'advanced';
  else if (accuracy !== null && accuracy < 65) profile = 'consolidation';

  const practiceDifficulty = profile === 'foundation' ? 'easy' : profile === 'advanced' ? 'hard' : 'medium';
  const verificationDifficulty = profile === 'foundation' ? 'medium' : 'hard';
  const theoryDepth = profile === 'foundation' ? 'basic' : profile === 'advanced' ? 'advanced' : 'consolidation';
  const labels = {
    foundation: { title: 'Reconstruir a base', description: 'Reforce conceitos essenciais e resolva primeiro questões de nível fácil.' },
    consolidation: { title: 'Consolidar o conteúdo', description: 'Conecte conceitos e pratique questões de nível médio antes da verificação.' },
    advanced: { title: 'Aprofundar e desafiar', description: 'Seu diagnóstico indica boa base. Priorize aplicação, exceções e questões mais exigentes.' },
  };
  return {
    profile,
    accuracy,
    answered: answered.length,
    total: questions.length,
    practiceDifficulty,
    verificationDifficulty,
    theoryDepth,
    ...labels[profile],
    nextStep: 'practice',
    shouldVerify: true,
  };
}

export function selectAdaptiveQuestions(questions = [], targetDifficulty = 'medium') {
  const items = Array.isArray(questions) ? questions : [];
  const targetIndex = Math.max(0, DIFFICULTY_ORDER.indexOf(targetDifficulty));
  return items.map((question, index) => {
    const currentIndex = DIFFICULTY_ORDER.indexOf(question?.difficulty);
    const distance = currentIndex < 0 ? 1 : Math.abs(currentIndex - targetIndex);
    return { question, index, distance };
  }).sort((a, b) => a.distance - b.distance || a.index - b.index)
    .map(({ question }) => question);
}

export function getAdaptiveDifficultyLabel(value) {
  return DIFFICULTY_LABEL[value] || DIFFICULTY_LABEL.medium;
}
