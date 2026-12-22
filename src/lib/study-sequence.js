export function splitTopicQuiz(questions) {
  const items = Array.isArray(questions) ? questions : [];
  if (items.length === 0) return { diagnostic: [], practice: [], verification: [] };
  if (items.length === 1) return { diagnostic: items, practice: [], verification: [] };

  // Keep three disjoint pools whenever the question bank supports them.
  // Larger topics reserve roughly 30% for diagnosis, then split the remainder.
  const diagnosticCount = items.length >= 15
    ? Math.min(10, Math.max(5, Math.ceil(items.length * 0.3)))
    : Math.max(1, Math.ceil(items.length * 0.3));
  const remaining = items.length - diagnosticCount;
  const practiceCount = remaining > 1 ? Math.ceil(remaining / 2) : remaining;

  return {
    diagnostic: items.slice(0, diagnosticCount),
    practice: items.slice(diagnosticCount, diagnosticCount + practiceCount),
    verification: items.slice(diagnosticCount + practiceCount),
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
