import { getLesson as getBaseLesson } from './lesson-content.js';
import { resolveLessonData as m01 } from '../data/lesson-content/m01-portuguese.js';
import { resolveLessonData as m02 } from '../data/lesson-content/m02-logic.js';
import { resolveLessonData as m03 } from '../data/lesson-content/m03-market.js';
import { resolveLessonData as m04 } from '../data/lesson-content/m04-ethics.js';
import { resolveLessonData as m05 } from '../data/lesson-content/m05-banking.js';
import { resolveLessonData as m06 } from '../data/lesson-content/m06-financial-math.js';
import { resolveLessonData as m07 } from '../data/lesson-content/m07-statistics.js';
import { resolveLessonData as m08 } from '../data/lesson-content/m08-digital.js';
import { resolveLessonData as m09 } from '../data/lesson-content/m09-sales.js';

function resolveModule(subject = '') {
  if (/portugu/i.test(subject)) return m01;
  if (/matemática\/raciocínio|raciocínio lógico/i.test(subject)) return m02;
  if (/atualidades do mercado financeiro/i.test(subject)) return m03;
  if (/ética, compliance/i.test(subject)) return m04;
  if (/conhecimentos bancários|securitários/i.test(subject)) return m05;
  if (/matemática financeira/i.test(subject)) return m06;
  if (/probabilidade e estatística/i.test(subject)) return m07;
  if (/informática e comportamentos digitais/i.test(subject)) return m08;
  if (/vendas, negociação e atendimento/i.test(subject)) return m09;
  return () => ({});
}

export function getLesson(subject, topic) {
  const data = resolveModule(subject)(subject, topic?.title || '');
  return getBaseLesson(subject, topic, data);
}
