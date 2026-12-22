import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from '../src/lib/lesson-content.js';

const cases = [
  {
    subject: 'Ética, Compliance e ESG',
    title: 'Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)',
    url: 'https://www.youtube.com/watch?v=bdkDcMixHrU',
    label: 'Masterclass: Ética, Compliance e ESG — Banestes',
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
    url: 'https://www.youtube.com/watch?v=iW2A_l4PbEY',
    label: 'B3: mercado de capitais e ofertas públicas — aula complementar',
  },
  {
    subject: 'Atualidades do Mercado Financeiro',
    title: 'Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro',
    url: 'https://youtu.be/qbzqGYtvW-k',
    label: 'Banco Central: como funciona a reunião do Copom',
  },
  {
    subject: 'Matemática Financeira',
    title: 'Cálculo financeiro aplicado a crédito e investimentos',
    url: 'https://eaulas.usp.br/portal/home.action/video?idItem=14040',
    label: 'USP: análise de investimentos — VPL e TIR',
  },
  {
    subject: 'Vendas, Negociação e Atendimento',
    title: 'Negociação: conceitos, etapas, estratégias e técnicas',
    url: 'https://www.youtube.com/watch?v=RpYqbyqsqao',
    label: 'Escola Politécnica da USP: ZOPA, BATNA e negociação',
  },
  {
    subject: 'Conhecimentos Bancários/Securitários',
    title: 'Previdência complementar aberta',
    url: 'https://www.youtube.com/watch?v=oDFDN9bA8uk',
    label: 'Itaú Private Bank: PGBL x VGBL, impostos e sucessão',
  },
  {
    subject: 'Conhecimentos Bancários/Securitários',
    title: 'Bancassurance',
    url: 'https://www.youtube.com/watch?v=cSeDMrGJ1kE',
    label: 'Bancassurance 2.0: produto no centro da experiência do cliente',
  },
  {
    subject: 'Conhecimentos Bancários/Securitários',
    title: 'Resolução CMN nº 4.966/2021',
    url: 'https://www.youtube.com/watch?v=lboErNcYEVA',
    label: 'BIP Brasil: 2ª reunião técnica — Resolução CMN 4.966',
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
