import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from '../src/lib/lesson-content.js';

const cases = [
  {
    subject: 'Ética, Compliance e ESG',
    title: 'Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)',
    url: 'https://www.youtube.com/watch?v=SKMrISMpiok',
    label: 'Aula específica: Guia de Conduta Ética do Banestes — concurso 2026',
  },
  {
    subject: 'Língua Portuguesa',
    title: 'Relação do texto com seu contexto histórico',
    url: 'https://www.youtube.com/watch?v=nhuySamPOBs',
    label: 'Kultivi: interpretação e contextualização histórica de textos',
  },
  {
    subject: 'Atualidades do Mercado Financeiro',
    title: 'Política monetária, Copom, Selic, inflação e taxas de juros, com seus impactos na economia',
    url: 'https://www.youtube.com/watch?v=0iUuaJr9EdI',
    label: 'Banco Central: o que é política monetária',
  },
  {
    subject: 'Atualidades do Mercado Financeiro',
    title: 'Atualidades e tendências do mercado financeiro brasileiro',
    url: 'https://youtube.com/live/VZ_3CCQb2XE',
    label: 'Gran: Reta Final FCC — Atualidades do Mercado Financeiro (Banestes 2026)',
  },
  {
    subject: 'Atualidades do Mercado Financeiro',
    title: 'Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro',
    url: 'https://youtube.com/live/VZ_3CCQb2XE',
    label: 'Gran: Reta Final FCC — Atualidades do Mercado Financeiro (Banestes 2026)',
  },
  {
    subject: 'Matemática Financeira',
    title: 'Cálculo financeiro aplicado a crédito e investimentos',
    url: 'https://eaulas.usp.br/portal/home.action/video?idItem=14040',
    label: 'USP: análise de investimentos — VPL e TIR',
  },
];

for (const item of cases) {
  test(`uses a topic-specific video for: ${item.title}`, () => {
    const lesson = getLesson(item.subject, { title: item.title });
    assert.equal(lesson.videoUrl, item.url);
    assert.equal(lesson.videoLabel, item.label);
    assert.ok(lesson.videoDescription?.trim());
  });
}
