import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from '../src/lib/lesson-content.js';

const cases = [
  {
    subject: 'Conhecimentos Bancários/Securitários',
    title: 'Regulação e supervisão dos mercados financeiro e securitário',
    url: 'https://www.youtube.com/watch?v=-5qC2QigqKk',
    label: 'Trajetória Concursos: órgãos normativos e supervisores do SFN e do mercado securitário',
  },

  {
    subject: 'Ética, Compliance e ESG',
    title: 'Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)',
    url: 'https://www.youtube.com/watch?v=SKMrISMpiok',
    label: 'Faith, Focus, and Results: Ética, Compliance e ESG no Banestes',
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
    url: 'https://www.youtube.com/watch?v=RBLuoS2sJ_c',
    label: 'Febraban Tech 2026: tecnologias emergentes e futuro do setor bancário',
  },
  {
    subject: 'Atualidades do Mercado Financeiro',
    title: 'Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro',
    url: 'https://www.youtube.com/watch?v=o0n7CQk1EMM',
    label: 'BTG Pactual: cenário macro 2026 — riscos geopolíticos, dólar e política monetária',
  },
  {
    subject: 'Matemática Financeira',
    title: 'Cálculo financeiro aplicado a crédito e investimentos',
    url: 'https://www.youtube.com/watch?v=iXyWWqCMHE4',
    label: 'Acerte as Contas: curso completo de Matemática Financeira — revisão por questões',
  },
  {
    subject: 'Vendas, Negociação e Atendimento',
    title: 'Negociação: conceitos, etapas, estratégias e técnicas',
    url: 'https://www.youtube.com/watch?v=SicPh_SbRa4',
    label: 'Pitch de Sucesso: técnicas de negociação — BATNA e ZOPA',
  },
  {
    subject: 'Conhecimentos Bancários/Securitários',
    title: 'Previdência complementar aberta',
    url: 'https://www.youtube.com/watch?v=N5GRatfWrcA',
    label: 'Brasilprev: tributação da previdência — regimes progressivo e regressivo em 2026',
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
    url: 'https://www.youtube.com/watch?v=raPmAwixHCU',
    label: 'KPMG Talks: Resolução CMN 4.966 — conceitos e impactos',
  },
  {
    subject: 'Noções de Probabilidade e Estatística',
    title: 'Aplicações em contextos financeiros, econômicos e organizacionais',
    url: 'https://www.youtube.com/watch?v=sKSXLm4Qfrg',
    label: 'UNIVESP: mensuração e avaliação de riscos financeiros',
  },
  {
    subject: 'Informática e Comportamentos Digitais',
    title: 'IA no banco: análise de crédito, prevenção à fraude, atendimento, riscos, vieses, explicabilidade, governança, segurança, LGPD e decisões automatizadas',
    url: 'https://www.youtube.com/watch?v=lZpmULfQizs',
    label: 'Oracle Brasil: aplicações de IA no setor financeiro',
  },
  {
    subject: 'Vendas, Negociação e Atendimento',
    title: 'Canais de atendimento e transformação digital no setor bancário',
    url: 'https://www.youtube.com/watch?v=m2nQ4uG70_U',
    label: 'Banco PAN: canais de atendimento digitais e telefônicos',
  },
  {
    subject: 'Vendas, Negociação e Atendimento',
    title: 'Resolução de conflitos, tratamento de reclamações e mediação',
    url: 'https://www.youtube.com/watch?v=amWEZEl4WS8',
    label: 'Orgânica: como lidar com reclamações e resolver problemas',
  },
  {
    subject: 'Matemática Financeira',
    title: 'Análise de financiamentos e empréstimos',
    url: 'https://www.youtube.com/watch?v=7bizgXhbUrY',
    label: 'O Primo Concursado: sistemas SAC e Price sem enrolação',
  },
  {
    subject: 'Matemática Financeira',
    title: 'Capitalização e desconto simples e composto',
    url: 'https://www.youtube.com/watch?v=rFdJD00EADc',
    label: 'Felippe Loureiro: descontos simples e compostos para concursos bancários',
  },
  {
    subject: 'Atualidades do Mercado Financeiro',
    title: 'Fintechs, bancos digitais, instituições de pagamento e novos modelos de negócio',
    url: 'https://www.youtube.com/watch?v=-EaPfw3dWi0',
    label: 'BextPlay: fintechs e bancos digitais — diferenças e funcionamento',
  },
  {
    subject: 'Língua Portuguesa',
    title: 'Discurso direto, indireto e indireto livre',
    url: 'https://www.youtube.com/watch?v=op-tZ7HkAXU',
    label: 'Kultivi Concursos: discurso direto, indireto e indireto livre',
  },
  {
    subject: 'Matemática/Raciocínio Lógico e Quantitativo',
    title: 'Números inteiros e racionais: operações, expressões numéricas, múltiplos e divisores, problemas',
    url: 'https://www.youtube.com/watch?v=3ORgI6oz6JY',
    label: 'Matemática para concursos: operações com números reais, inteiros e racionais',
  },
  {
    subject: 'Matemática/Raciocínio Lógico e Quantitativo',
    title: 'Frações e operações com frações',
    url: 'https://www.youtube.com/watch?v=qrGscT-mSjo',
    label: 'Prof. Edu Tavares: frações para concursos — matemática do zero',
  },
  {
    subject: 'Matemática/Raciocínio Lógico e Quantitativo',
    title: 'Estrutura lógica de relações arbitrárias (pessoas, lugares, objetos ou eventos fictícios); deduzir novas informações e avaliar as condições',
    url: 'https://www.youtube.com/watch?v=lMDPcFOpG10',
    label: 'Felippe Loureiro: associação lógica para concursos',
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