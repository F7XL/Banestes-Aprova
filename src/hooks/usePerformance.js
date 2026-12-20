import { useMemo } from 'react';
import { summarizeTopicPerformance } from '../lib/study-recommendations.js';
import { buildPerformanceDashboard } from '../lib/performance-dashboard.js';
import { scopePerformanceAttempts } from '../lib/performance-data.js';

/** Memoizes the adaptive review list and the candidate's performance dashboard. */
export function usePerformance({
  userId,
  topics,
  subjects,
  topicQuestions,
  performanceAttempts,
  done,
  mockHistory,
  studySessions,
}) {
  const safeTopics = Array.isArray(topics) ? topics : [];
  const safeSubjects = Array.isArray(subjects) ? subjects : [];
  const safeQuestions = Array.isArray(topicQuestions) ? topicQuestions : [];
  const scopedAttempts = useMemo(
    () => scopePerformanceAttempts(performanceAttempts, userId),
    [performanceAttempts, userId],
  );
  const adaptiveRecommendations = useMemo(
    () => summarizeTopicPerformance({
      topics: safeTopics.filter((topic) => !String(topic?.title || '').toLowerCase().includes('conteúdo programático do edital')),
      subjects: safeSubjects,
      questions: safeQuestions,
      attempts: scopedAttempts,
      completed: done,
      limit: 8,
    }),
    [userId, safeTopics, safeSubjects, safeQuestions, scopedAttempts, done],
  );

  const performanceDashboard = useMemo(
    () => buildPerformanceDashboard({
      subjects: safeSubjects,
      topics: safeTopics,
      questions: safeQuestions,
      attempts: scopedAttempts,
      mockHistory,
      sessions: studySessions,
    }),
    [userId, safeSubjects, safeTopics, safeQuestions, scopedAttempts, mockHistory, studySessions],
  );

  return { adaptiveRecommendations, performanceDashboard };
}
