import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from '../src/lib/lesson-content.js';

const cases = [
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "title": "Regulação e supervisão dos mercados financeiro e securitário",
    "url": "https://www.youtube.com/watch?v=-5qC2QigqKk",
    "label": "Trajetória Concursos: órgãos normativos e supervisores do SFN e do mercado securitário"
  },

  {
    "subject": "Atualidades do Mercado Financeiro",
    "title": "Atualidades e tendências do mercado financeiro brasileiro",
    "url": "https://www.youtube.com/watch?v=RBLuoS2sJ_c",
    "label": "Febraban Tech 2026: tecnologias emergentes e futuro do setor bancário"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "title": "Mercado financeiro e de capitais: conceitos, produtos, serviços e indicadores",
    "url": "https://www.youtube.com/watch?v=3kkDKX6I24w",
    "label": "CVM Educacional: mercado de capitais — estrutura e funcionamento"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "title": "Resolução CMN nº 4.966/2021",
    "url": "https://www.youtube.com/watch?v=raPmAwixHCU",
    "label": "KPMG Talks: Resolução CMN 4.966 — conceitos e impactos"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "title": "ESG aplicado ao setor financeiro",
    "url": "https://www.youtube.com/watch?v=brWxWhuSMw4",
    "label": "Insper: financiamento da transição para a economia verde"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "title": "Ética no serviço público e nas instituições financeiras",
    "url": "https://www.youtube.com/watch?v=lfwsj-o8j5s",
    "label": "Estratégia Concursos: ética no serviço público — resumo em uma aula"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "title": "Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)",
    "url": "https://www.youtube.com/watch?v=SKMrISMpiok",
    "label": "Faith, Focus, and Results: Ética, Compliance e ESG no Banestes"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "title": "Integridade, transparência, responsabilidade e conflitos de interesse",
    "url": "https://www.youtube.com/watch?v=-mYiPVgZow8",
    "label": "CGU: prevenção e regulação de conflitos de interesse"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "title": "Prevenção e combate à corrupção, fraudes e lavagem de dinheiro",
    "url": "https://www.youtube.com/watch?v=AxaiH0JxICU",
    "label": "Prevenção à lavagem de dinheiro: Lei 9.613/98"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "title": "Sustentabilidade e responsabilidade socioambiental corporativa",
    "url": "https://www.youtube.com/watch?v=Nrg56zAa3JU",
    "label": "Sebrae Talks: sustentabilidade empresarial e impacto ambiental"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Conectivos",
    "url": "https://www.youtube.com/watch?v=C-oAYkx7FOs",
    "label": "Prof. Wilson Rochenbach: conjunção — aula 1"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Coordenação e subordinação",
    "url": "https://www.youtube.com/watch?v=zRYeauBptu4",
    "label": "Prof. Álvaro Ferreira: orações coordenadas e subordinadas"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Correlação de tempos e modos verbais",
    "url": "https://www.youtube.com/watch?v=mDKmFyMAgsw",
    "label": "Gran Cursos: verbos, tempos, modos e correlação"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Flexão nominal e verbal",
    "url": "https://www.youtube.com/watch?v=Ur0UkrvSxKU",
    "label": "Preparação Concurso: classes de palavras e flexões nominal e verbal"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Redação: confronto e reconhecimento de frases corretas e incorretas; organização e reorganização de orações e períodos; equivalência e transformação de estruturas",
    "url": "https://www.youtube.com/watch?v=40O0NVne4ho",
    "label": "Aula de reescrita de frases para concursos"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Relação do texto com seu contexto histórico",
    "url": "https://www.youtube.com/watch?v=nhuySamPOBs",
    "label": "Kultivi: interpretação e contextualização histórica de textos"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Vozes do verbo",
    "url": "https://www.youtube.com/watch?v=xdTy9oWHmYs",
    "label": "Prof. Álvaro Ferreira: vozes ativa e passiva para concursos"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "title": "Educação financeira e orientação ao cliente",
    "url": "https://www.youtube.com/watch?v=cI4uyJ57DZc",
    "label": "Banco Central: superendividamento e educação financeira"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "title": "Produtos e serviços bancários: características, benefícios e adequação ao perfil",
    "url": "https://www.youtube.com/watch?v=KqpRcof4WBk",
    "label": "ANBIMA Summit: oferta de produtos e suitability"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "title": "Educação financeira, inclusão financeira e proteção do consumidor financeiro",
    "url": "https://www.youtube.com/watch?v=8tm1dzYKENw",
    "label": "Banco Central: cidadania financeira, educação e proteção"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "title": "Educação financeira e proteção do consumidor de produtos e serviços financeiros",
    "url": "https://www.youtube.com/watch?v=8tm1dzYKENw",
    "label": "Banco Central: cidadania financeira, educação e proteção"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "title": "Perfil, necessidades e comportamento do consumidor de produtos financeiros",
    "url": "https://www.youtube.com/watch?v=TaksB-e565Q",
    "label": "Sebrae SP: aprenda a definir o perfil do seu cliente"
  },
  {
    "subject": "Língua Portuguesa",
    "title": "Pronomes",
    "url": "https://www.youtube.com/watch?v=4LVbsP4v13c",
    "label": "Português com Letícia: pronomes"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "title": "ESG aplicado ao setor financeiro",
    "url": "https://www.youtube.com/watch?v=brWxWhuSMw4",
    "label": "Insper: financiamento da transição para a economia verde"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "title": "Consórcio",
    "url": "https://www.youtube.com/watch?v=YAsBZMmwu3c",
    "label": "Banco Central: como funciona um consórcio"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "title": "Open Finance, Pix, moedas digitais, inovação e transformação digital",
    "url": "https://www.youtube.com/watch?v=1L37pWJapgc",
    "label": "Let’s Money: Open Finance, regulação, Pix e portabilidade — entrevista com especialista do BCB"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "title": "Open Finance, Pix, meios eletrônicos de pagamento e inovação",
    "url": "https://www.youtube.com/watch?v=XE9Qo9_0P24",
    "label": "Banco Central: como funciona o Open Finance"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "title": "Conceitos básicos de estatística e análise de dados",
    "url": "https://www.youtube.com/watch?v=5ctWgFOizkQ",
    "label": "Aula de Estatística: população, amostra e organização de dados"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "title": "Captação, intermediação e aplicação de recursos financeiros",
    "url": "https://www.youtube.com/watch?v=yd_63XuFPU0",
    "label": "Dicionário do Mercado: intermediação financeira direta e indireta"
  },
  {
    "subject": "Matemática Financeira",
    "title": "Razão, proporção, porcentagem e variação percentual",
    "url": "https://www.youtube.com/watch?v=8hLlwI51R8M",
    "label": "Descomplica: razão, proporção e porcentagem"
  },
]; 

for (const item of cases) {
  test(`applies the curated direct video to fallback lesson: ${item.title}`, () => {
    const lesson = getLesson(item.subject, { title: item.title });
    assert.equal(lesson.videoUrl, item.url);
    assert.equal(lesson.videoLabel, item.label);
    assert.ok(lesson.videoDescription?.trim());
    assert.ok(!lesson.videoUrl.includes('youtube.com/results?search_query='));
  });
}