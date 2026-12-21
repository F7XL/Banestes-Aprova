import { hasSelectedOption } from './attempt-utils.js';
const DAY_MS = 24 * 60 * 60 * 1000;
const DIFFICULTY_WEIGHT = { easy: 1, medium: 1.15, hard: 1.3 };

function difficultyOf(question) {
  const value = String(question?.difficulty || '').toLowerCase();
  return DIFFICULTY_WEIGHT[value] ? value : 'medium';
}

function classifyTopic({ total, uniqueQuestions, accuracy, recentTotal, recentAccuracy }) {
  if (total < 3 || uniqueQuestions < 2) return { level: 'insufficient', label: 'Dados insuficientes', confidence: 'low', confidenceLabel: 'Baixa' };
  if (accuracy < 55) return { level: 'weak', label: 'Precisa de reforço', confidence: total >= 5 && uniqueQuestions >= 4 ? 'medium' : 'low', confidenceLabel: total >= 5 && uniqueQuestions >= 4 ? 'Média' : 'Baixa' };
  if (total >= 10 && uniqueQuestions >= 7 && accuracy >= 80 && recentTotal >= 3 && recentAccuracy >= 75) {
    return { level: 'mastered', label: 'Dominado', confidence: 'high', confidenceLabel: 'Alta' };
  }
  if (total >= 5 && uniqueQuestions >= 4) return { level: 'developing', label: 'Em desenvolvimento', confidence: 'medium', confidenceLabel: 'Média' };
  return { level: 'developing', label: 'Em desenvolvimento', confidence: 'low', confidenceLabel: 'Baixa' };
}

export function buildMasteryMap({ topics = [], subjects = [], questions = [], attempts = [], now = Date.now(), windowDays = 180 } = {}) {
  topics = Array.isArray(topics) ? topics : [];
  subjects = Array.isArray(subjects) ? subjects : [];
  questions = Array.isArray(questions) ? questions : [];
  attempts = Array.isArray(attempts) ? attempts : [];
  const questionById = new Map(questions.map((question) => [String(question.id), question]));
  const subjectById = new Map(subjects.map((subject) => [String(subject.id), subject]));
  const cutoff = now - Math.max(1, Number(windowDays) || 180) * DAY_MS;
  const stats = new Map();
  const seenAttempts = new Set();

  for (const attempt of attempts) {
    if (!hasSelectedOption(attempt)) continue;
    const timestamp = Date.parse(attempt.attempted_at);
    if (!Number.isFinite(timestamp) || timestamp < cutoff || timestamp > now) continue;
    const questionId = String(attempt.question_id || '');
    const attemptKey = [attempt.user_id || '', questionId, attempt.attempted_at, attempt.selected_option ?? ''].join('|');
    if (seenAttempts.has(attemptKey)) continue;
    seenAttempts.add(attemptKey);
    const question = questionById.get(questionId);
    const topicId = String(attempt.topic_id || question?.topic_id || '');
    if (!topicId) continue;
    const difficulty = difficultyOf(question);
    const weight = DIFFICULTY_WEIGHT[difficulty];
    const row = stats.get(topicId) || {
      total: 0, correct: 0, weightedTotal: 0, weightedCorrect: 0,
      recentTotal: 0, recentCorrect: 0, uniqueQuestions: new Set(),
      difficultyCounts: { easy: 0, medium: 0, hard: 0 },
      lastAttemptAt: null,
    };
    row.total += 1;
    row.weightedTotal += weight;
    if (attempt.is_correct === true) {
      row.correct += 1;
      row.weightedCorrect += weight;
    }
    if (questionId) row.uniqueQuestions.add(questionId);
    row.difficultyCounts[difficulty] += 1;
    if (timestamp >= now - 30 * DAY_MS) {
      row.recentTotal += 1;
      if (attempt.is_correct === true) row.recentCorrect += 1;
    }
    if (!row.lastAttemptAt || timestamp > Date.parse(row.lastAttemptAt)) row.lastAttemptAt = attempt.attempted_at;
    stats.set(topicId, row);
  }

  const topicRows = topics
    .filter((topic) => !String(topic?.title || '').toLowerCase().includes('conteúdo programático do edital'))
    .map((topic) => {
      const row = stats.get(String(topic.id)) || {
        total: 0, correct: 0, weightedTotal: 0, weightedCorrect: 0,
        recentTotal: 0, recentCorrect: 0, uniqueQuestions: new Set(),
        difficultyCounts: { easy: 0, medium: 0, hard: 0 }, lastAttemptAt: null,
      };
      const total = row.total;
      const uniqueQuestions = row.uniqueQuestions.size;
      const accuracy = total ? Math.round(row.correct / total * 100) : null;
      const weightedAccuracy = row.weightedTotal ? Math.round(row.weightedCorrect / row.weightedTotal * 100) : null;
      const recentAccuracy = row.recentTotal ? Math.round(row.recentCorrect / row.recentTotal * 100) : null;
      const classification = classifyTopic({ total, uniqueQuestions, accuracy: weightedAccuracy ?? 0, recentTotal: row.recentTotal, recentAccuracy });
      const subject = subjectById.get(String(topic.subject_id));
      return {
        topicId: topic.id,
        topicTitle: topic.title,
        subjectId: topic.subject_id,
        subjectName: subject?.name || 'Disciplina',
        total, correct: row.correct, errors: total - row.correct,
        uniqueQuestions, accuracy, weightedAccuracy, recentAccuracy,
        recentTotal: row.recentTotal,
        difficultyCounts: row.difficultyCounts,
        lastAttemptAt: row.lastAttemptAt,
        ...classification,
      };
    });

  const subjectRows = subjects.map((subject) => {
    const rows = topicRows.filter((topic) => topic.subjectId === subject.id);
    const practiced = rows.filter((topic) => topic.total > 0);
    const evaluated = rows.filter((topic) => topic.total >= 3 && topic.uniqueQuestions >= 2);
    const total = practiced.reduce((sum, topic) => sum + topic.total, 0);
    const correct = practiced.reduce((sum, topic) => sum + topic.correct, 0);
    const mastered = rows.filter((topic) => topic.level === 'mastered').length;
    const weak = rows.filter((topic) => topic.level === 'weak').length;
    return {
      subjectId: subject.id, subjectName: subject.name, total, correct,
      accuracy: total ? Math.round(correct / total * 100) : null,
      topicCount: rows.length, practicedTopics: practiced.length, evaluatedTopics: evaluated.length,
      masteredTopics: mastered, weakTopics: weak,
      coverage: rows.length ? Math.round(practiced.length / rows.length * 100) : 0,
    };
  });

  const counts = topicRows.reduce((result, topic) => {
    result[topic.level] += 1;
    return result;
  }, { insufficient: 0, weak: 0, developing: 0, mastered: 0 });

  return {
    topics: topicRows,
    subjects: subjectRows,
    counts,
    totalTopics: topicRows.length,
    evaluatedTopics: topicRows.filter((topic) => topic.total >= 3 && topic.uniqueQuestions >= 2).length,
    practicedTopics: topicRows.filter((topic) => topic.total > 0).length,
    windowDays: Math.max(1, Number(windowDays) || 180),
  };
}
