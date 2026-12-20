export function splitTopicQuiz(questions) {
  const items = Array.isArray(questions) ? questions : [];
  if (items.length === 0) return { diagnostic: [], practice: [] };
  if (items.length === 1) return { diagnostic: items, practice: items };
  // Reserve 5–10 questions for diagnosis when the topic has enough items.
  // Small sets are split proportionally so the final round stays distinct.
  const splitAt = items.length >= 6
    ? Math.min(10, Math.max(5, Math.ceil(items.length * 0.3)))
    : Math.ceil(items.length / 2);
  return {
    diagnostic: items.slice(0, splitAt),
    practice: items.slice(splitAt),
  };
}
