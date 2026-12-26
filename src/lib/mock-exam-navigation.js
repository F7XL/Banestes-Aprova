import { getMockConfidenceLabel, normalizeMockConfidenceMap, normalizeMockReviewFlags } from './mock-exam-confidence.js';

export function buildMockQuestionNavigation(questions, answers = {}, currentIndex = -1, marks = {}) {
  const confidence = normalizeMockConfidenceMap(marks.confidence);
  const reviewFlags = normalizeMockReviewFlags(marks.reviewFlags);
  return (Array.isArray(questions) ? questions : []).map((question, index) => {
    const selected = answers?.[index];
    const answered = Number.isInteger(selected) && selected >= 0 && selected <= 4;
    const confidenceLevel = confidence[index] || null;
    const reviewLater = Boolean(reviewFlags[index]);
    const extras = [
      getMockConfidenceLabel(confidenceLevel),
      reviewLater ? 'revisar depois' : null,
    ].filter(Boolean);
    return {
      index,
      number: index + 1,
      questionId: question?.id ?? null,
      subjectName: question?.subjectName || 'Disciplina não identificada',
      answered,
      current: index === currentIndex,
      confidence: confidenceLevel,
      reviewLater,
      status: index === currentIndex ? 'current' : answered ? 'answered' : 'unanswered',
      ariaLabel: `Questão ${index + 1}, ${answered ? 'respondida' : 'em branco'}${index === currentIndex ? ', atual' : ''}${extras.length ? ', ' + extras.join(', ') : ''}`,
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
    reviewLater: rows.filter((item) => item.reviewLater).length,
    markedConfidence: rows.filter((item) => item.confidence).length,
    progress: rows.length ? Math.round((answered / rows.length) * 100) : 0,
  };
}
