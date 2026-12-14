import { useMemo } from 'react';
import { summarizeTopicPerformance } from '../lib/study-recommendations.js';
import { buildPerformanceDashboard } from '../lib/performance-dashboard.js';

/** Memoizes the adaptive review list and the candidate's performance dashboard. */
export function usePerformance({
  topics,
  subjects,
  topicQuestions,
  performanceAttempts,
  done,
  mockHistory,
  studySessions,
}) {
  const adaptiveRecommendations = useMemo(
    () => summarizeTopicPerformance({
      topics: topics.filter((topic) => !topic.title.toLowerCase().includes('conteúdo programático do edital')),
      subjects,
      questions: topicQuestions,
      attempts: performanceAttempts,
      completed: done,
      limit: 8,
    }),
    [topics, subjects, topicQuestions, performanceAttempts, done],
  );

  const performanceDashboard = useMemo(
    () => buildPerformanceDashboard({
      subjects,
      topics,
      questions: topicQuestions,
      attempts: performanceAttempts,
      mockHistory,
      sessions: studySessions,
    }),
    [subjects, topics, topicQuestions, performanceAttempts, mockHistory, studySessions],
  );

  return { adaptiveRecommendations, performanceDashboard };
}
