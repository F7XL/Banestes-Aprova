export function splitTopicQuiz(questions) {
  const items = Array.isArray(questions) ? questions : [];
  if (items.length === 0) return { diagnostic: [], practice: [], verification: [] };

  // The approved learning flow starts with theory, so no questions are withheld
  // for a pre-theory diagnostic. Every available question belongs to practice
  // or, when possible, a separate verification round.
  if (items.length === 1) return { diagnostic: [], practice: items, verification: [] };

  const practiceCount = Math.min(items.length - 1, Math.ceil(items.length * 0.7));
  return {
    diagnostic: [],
    practice: items.slice(0, practiceCount),
    verification: items.slice(practiceCount),
  };
}

const TOPIC_STAGES = new Set(['theory', 'practice', 'verification', 'review', 'complete']);

/**
 * Normalizes saved topic stages after the learning flow changed to theory first.
 * Legacy diagnostic screens now open the theory; legacy final stages map to practice.
 */
export function normalizeTopicStudyStage(stage) {
  if (stage === 'diagnostic' || stage == null || stage === '') return 'theory';
  if (stage === 'final') return 'practice';
  return TOPIC_STAGES.has(stage) ? stage : 'theory';
}
