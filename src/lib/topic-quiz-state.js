export function normalizeTopicQuizAnswers(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).flatMap(([key, answers]) => {
      if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return [];
      const validAnswers = Object.fromEntries(
        Object.entries(answers).filter(([, choice]) =>
          Number.isInteger(choice) && choice >= 0 && choice <= 4,
        ),
      );
      return [[key, validAnswers]];
    }),
  );
}

export function normalizeTopicQuizResults(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter(([, result]) =>
      result && typeof result === 'object' &&
      !Array.isArray(result) &&
      Number.isSafeInteger(result.score) &&
      result.score >= 0,
    ).map(([key, result]) => [key, { score: result.score }]),
  );
}
