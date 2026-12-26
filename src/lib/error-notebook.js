import { hasSelectedOption } from './attempt-utils.js';

const normalizeText = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function optionIndex(value) {
  if (Number.isInteger(value) && value >= 0 && value <= 4) return value;
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toUpperCase();
  if (/^[A-E]$/.test(normalized)) return normalized.charCodeAt(0) - 65;
  return null;
}

function normalizeDifficulty(value) {
  const difficulty = String(value || '').toLowerCase();
  return difficulty === 'easy' || difficulty === 'hard' || difficulty === 'medium' ? difficulty : 'medium';
}

function getQuestionSnapshot(question, attempt) {
  const options = Array.isArray(question?.options) ? question.options : attempt?.question?.options || [];
  const correctIndex = optionIndex(question?.correct_option ?? attempt?.correct_option ?? attempt?.question?.correct_option);
  const selectedIndex = optionIndex(attempt?.selected_option);
  return {
    prompt: question?.prompt || attempt?.question?.prompt || attempt?.question || 'Questão sem enunciado disponível',
    options,
    correctIndex,
    selectedIndex,
    explanation: question?.explanation || attempt?.question?.explanation || attempt?.explanation || '',
    optionExplanations: question?.option_explanations || attempt?.question?.option_explanations || null,
    sourceReference: question?.source_reference || attempt?.question?.source_reference || '',
    difficulty: normalizeDifficulty(question?.difficulty || attempt?.difficulty || attempt?.question?.difficulty),
  };
}

function collectAttemptRows({ attempts = [], reviewAttempts = [], diagnostics = [] } = {}) {
  return [...(Array.isArray(attempts) ? attempts : []), ...(Array.isArray(reviewAttempts) ? reviewAttempts : []), ...(Array.isArray(diagnostics) ? diagnostics : [])];
}

function buildRetryOutcomeByQuestion({ userId, attempts = [], reviewAttempts = [], diagnostics = [] } = {}) {
  const lastErrorAt = new Map();
  const lastCorrectAt = new Map();
  for (const attempt of collectAttemptRows({ attempts, reviewAttempts, diagnostics })) {
    if (!attempt || !hasSelectedOption(attempt) || (userId && attempt.user_id !== userId)) continue;
    const questionId = String(attempt.question_id || '');
    if (!questionId) continue;
    const timestamp = Date.parse(attempt.attempted_at || '');
    if (!Number.isFinite(timestamp)) continue;
    if (attempt.is_correct === true) {
      lastCorrectAt.set(questionId, Math.max(lastCorrectAt.get(questionId) || 0, timestamp));
    } else {
      lastErrorAt.set(questionId, Math.max(lastErrorAt.get(questionId) || 0, timestamp));
    }
  }
  const outcomes = new Map();
  for (const [questionId, errorAt] of lastErrorAt) {
    const correctAt = lastCorrectAt.get(questionId) || 0;
    outcomes.set(questionId, {
      lastErrorAt: errorAt,
      lastCorrectAt: correctAt || null,
      retriedSuccessfully: correctAt > errorAt,
    });
  }
  return outcomes;
}

export function buildErrorNotebookEntries({
  userId,
  attempts = [],
  questions = [],
  topics = [],
  subjects = [],
  diagnostics = [],
  reviewAttempts = [],
  mockSessions = [],
  legacyMockErrors = [],
} = {}) {
  const questionById = new Map(questions.map((question) => [String(question.id), question]));
  const topicById = new Map(topics.map((topic) => [String(topic.id), topic]));
  const subjectById = new Map(subjects.map((subject) => [String(subject.id), subject]));
  const simulatedEndTimes = new Set(mockSessions.filter((session) => session?.session_type === 'simulated_exam').map((session) => session.ended_at).filter(Boolean));
  const uniqueAttempts = new Map();

  for (const attempt of [...(Array.isArray(attempts) ? attempts : []), ...(Array.isArray(reviewAttempts) ? reviewAttempts : [])]) {
    if (!attempt || !hasSelectedOption(attempt) || (userId && attempt.user_id !== userId)) continue;
    const questionId = String(attempt.question_id || '');
    const timestamp = attempt.attempted_at || '';
    const key = [attempt.user_id || userId || '', questionId, timestamp, attempt.selected_option ?? ''].join('|');
    const previous = uniqueAttempts.get(key);
    const priority = (row) => row?.source === 'review' || row?.source === 'diagnostic' || row?.source === 'mock' ? 3 : row?.source === 'local-practice-offline' ? 1 : 2;
    if (!previous || priority(attempt) > priority(previous)) uniqueAttempts.set(key, attempt);
  }

  const entries = [];
  for (const [key, attempt] of uniqueAttempts) {
    if (attempt.is_correct === true) continue;
    const questionId = String(attempt.question_id || '');
    const question = questionById.get(questionId);
    const snapshot = getQuestionSnapshot(question, attempt);
    const topicId = attempt.topic_id || question?.topic_id || '';
    const topic = topicById.get(String(topicId));
    const subject = topic ? subjectById.get(String(topic.subject_id)) : null;
    entries.push({
      id: key,
      userId: attempt.user_id || userId || '',
      questionId,
      topicId: String(topicId),
      topicTitle: topic?.title || attempt.topic_title || '',
      subjectId: String(topic?.subject_id || ''),
      subjectName: subject?.name || attempt.subject_name || '',
      date: attempt.attempted_at || '',
      source: attempt.source === 'diagnostic' ? 'diagnostic'
        : attempt.source === 'review' ? 'review'
        : attempt.source === 'mock' || simulatedEndTimes.has(attempt.attempted_at) ? 'mock' : 'practice',
      selectedOption: snapshot.selectedIndex,
      correctOption: snapshot.correctIndex,
      ...snapshot,
      retryable: Boolean(questionId && snapshot.options.length === 5 && snapshot.correctIndex != null),
      legacy: false,
    });
  }

  for (const diagnostic of Array.isArray(diagnostics) ? diagnostics : []) {
    if (!diagnostic || !hasSelectedOption(diagnostic) || diagnostic.user_id !== userId || diagnostic.is_correct === true) continue;
    const questionId = String(diagnostic.question_id || '');
    const question = questionById.get(questionId);
    const snapshot = getQuestionSnapshot(question, diagnostic);
    const topicId = diagnostic.topic_id || question?.topic_id || '';
    const topic = topicById.get(String(topicId));
    const subject = topic ? subjectById.get(String(topic.subject_id)) : null;
    const key = ['diagnostic', diagnostic.id || questionId, diagnostic.attempted_at || ''].join('|');
    if (entries.some((entry) => entry.id === key)) continue;
    entries.push({
      id: key, userId, questionId, topicId: String(topicId),
      topicTitle: topic?.title || diagnostic.topic_title || '',
      subjectId: String(topic?.subject_id || ''),
      subjectName: subject?.name || diagnostic.subject_name || '',
      date: diagnostic.attempted_at || '', source: 'diagnostic',
      selectedOption: snapshot.selectedIndex, correctOption: snapshot.correctIndex,
      ...snapshot, retryable: Boolean(questionId && snapshot.options.length === 5 && snapshot.correctIndex != null),
      legacy: false,
    });
  }

  const knownPrompts = new Set(entries.map((entry) => normalizeText(entry.prompt)));
  for (const [index, legacy] of (Array.isArray(legacyMockErrors) ? legacyMockErrors : []).entries()) {
    const prompt = legacy?.question || '';
    if (!prompt || knownPrompts.has(normalizeText(prompt))) continue;
    entries.push({
      id: 'legacy-mock|' + index + '|' + (legacy.date || ''),
      userId: userId || '', questionId: '', topicId: '',
      topicTitle: legacy.topic || '', subjectId: '', subjectName: legacy.subject || '',
      date: legacy.date || '', source: 'mock',
      prompt, options: [], selectedIndex: null, correctIndex: null,
      selectedAnswer: legacy.chosenAnswer, correctAnswer: legacy.correctAnswer,
      explanation: legacy.explanation || '', retryable: false, legacy: true, difficulty: 'medium', retriedSuccessfully: false,
    });
  }

  const recurrence = new Map();
  for (const entry of entries) {
    const key = entry.questionId || normalizeText(entry.prompt);
    recurrence.set(key, (recurrence.get(key) || 0) + 1);
  }
  const retryOutcomes = buildRetryOutcomeByQuestion({ userId, attempts, reviewAttempts, diagnostics });
  return entries.map((entry) => {
    const outcome = retryOutcomes.get(entry.questionId) || {};
    return {
      ...entry,
      difficulty: normalizeDifficulty(entry.difficulty),
      recurrence: recurrence.get(entry.questionId || normalizeText(entry.prompt)) || 1,
      retriedSuccessfully: Boolean(outcome.retriedSuccessfully),
    };
  }).sort((a, b) => Date.parse(b.date || '') - Date.parse(a.date || ''));
}

export function filterErrorNotebookEntries(entries, filters = {}) {
  const query = normalizeText(filters.query);
  const cutoff = filters.days && filters.days !== 'all' ? Date.now() - Number(filters.days) * 86400000 : null;
  return (Array.isArray(entries) ? entries : []).filter((entry) => {
    if (filters.source && filters.source !== 'all' && entry.source !== filters.source) return false;
    if (filters.subjectId && filters.subjectId !== 'all' && entry.subjectId !== filters.subjectId) return false;
    if (filters.topicId && filters.topicId !== 'all' && entry.topicId !== filters.topicId) return false;
    if (filters.difficulty && filters.difficulty !== 'all' && entry.difficulty !== filters.difficulty) return false;
    if (filters.recurring && !(entry.recurrence > 1)) return false;
    if (filters.pendingSuccess && entry.retriedSuccessfully) return false;
    if (cutoff && (!entry.date || Date.parse(entry.date) < cutoff)) return false;
    if (query && !normalizeText([entry.prompt, entry.topicTitle, entry.subjectName, entry.explanation].join(' ')).includes(query)) return false;
    return true;
  });
}
