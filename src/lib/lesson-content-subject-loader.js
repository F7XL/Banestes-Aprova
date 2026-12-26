/**
 * Resolves only the content module for the discipline currently being studied.
 * Each dynamic import becomes an independent production chunk.
 */
export function loadSubjectLessonContent(subject = '') {
  if (/portugu/i.test(subject)) return import('../data/lesson-content/m01-portuguese.js');
  if (/matemática\/raciocínio|raciocínio lógico/i.test(subject)) return import('../data/lesson-content/m02-logic.js');
  if (/atualidades do mercado financeiro/i.test(subject)) return import('../data/lesson-content/m03-market.js');
  if (/ética, compliance/i.test(subject)) return import('../data/lesson-content/m04-ethics.js');
  if (/conhecimentos bancários|securitários/i.test(subject)) return import('../data/lesson-content/m05-banking.js');
  if (/matemática financeira/i.test(subject)) return import('../data/lesson-content/m06-financial-math.js');
  if (/probabilidade e estatística/i.test(subject)) return import('../data/lesson-content/m07-statistics.js');
  if (/informática e comportamentos digitais/i.test(subject)) return import('../data/lesson-content/m08-digital.js');
  if (/vendas, negociação e atendimento/i.test(subject)) return import('../data/lesson-content/m09-sales.js');
  return Promise.resolve({ resolveLessonData: () => ({}) });
}
