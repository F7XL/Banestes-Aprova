import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from './lesson-content.test-helper.js';

const portuguese = 'Língua Portuguesa';

test('Ortografia não recebe blocos genéricos de outras áreas de Português', () => {
  const lesson = getLesson(portuguese, { title: 'Ortografia e acentuação' });
  const headings = lesson.sections.map(([heading]) => heading);
  assert.ok(headings.length >= 8, 'a aula específica deve preservar seus oito blocos-base');
  for (const generic of [
    'Leitura no padrão FCC',
    'Concordância e regência em contexto',
    'Pontuação e orações',
    'Revisão ativa',
  ]) {
    assert.ok(!headings.includes(generic), `não deve incluir o bloco genérico "${generic}"`);
  }
});

test('Ortografia não repete hífen, acentuação e hiatos em blocos adicionais', () => {
  const lesson = getLesson(portuguese, { title: 'Ortografia e acentuação' });
  const headings = lesson.sections.map(([heading]) => heading);
  const bodies = lesson.sections.map(([, body]) => body).join(' ').toLowerCase();
  assert.equal(headings.length, 12, 'a aula deve ter oito blocos-base, dois aprofundamentos específicos e dois blocos integradores');
  assert.equal(headings.filter((heading) => /hífen/i.test(heading)).length, 2);
  assert.equal(headings.filter((heading) => /acentuação|hiato/i.test(heading)).length, 2);
  assert.equal(headings.filter((heading) => /grafias que confundem/i.test(heading)).length, 1);
  assert.ok(bodies.includes('por que/porque/por quê/porquê'));
  assert.ok(!headings.some((heading) => /hífen e prefixação|acentuação: regras de posição/i.test(heading)));
});

test('Crase permanece focada no conteúdo específico do tópico', () => {
  const lesson = getLesson(portuguese, { title: 'Emprego do sinal indicativo de crase' });
  const headings = lesson.sections.map(([heading]) => heading);
  assert.ok(headings.includes('Teste básico'));
  assert.ok(headings.includes('Casos frequentes'));
  assert.ok(headings.includes('Proibições e facultatividade'));
  assert.ok(!headings.includes('Compreensão, inferência e argumentação'));
  assert.ok(!headings.includes('Gramática em contexto: classes, sintaxe e relações'));
});

test('tópicos específicos mantêm videoaula e exemplo', () => {
  for (const title of ['Ortografia e acentuação', 'Emprego do sinal indicativo de crase']) {
    const lesson = getLesson(portuguese, { title });
    assert.ok(lesson.example && lesson.example.length > 20);
    assert.ok(lesson.videoUrl, `videoaula ausente em ${title}`);
  }
});


test('os 110 tópicos do edital resolvem aulas específicas, com exemplo e videoaula direta', () => {
  const catalog = [
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Atualidades e tendências do mercado financeiro brasileiro"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Educação financeira, inclusão financeira e proteção do consumidor financeiro"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Finanças sustentáveis e ESG no mercado financeiro"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Fintechs, bancos digitais, instituições de pagamento e tendências do setor bancário"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Mercado financeiro e de capitais: conceitos, produtos, serviços e indicadores"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Open Finance, Pix, moedas digitais, inovação e transformação digital"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Política monetária, Copom, Selic, inflação e taxas de juros, com seus impactos na economia"
  },
  {
    "subject": "Atualidades do Mercado Financeiro",
    "topic": "Sistema Financeiro Nacional: estrutura, órgãos normativos, supervisores e operadores"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Atendimento, comercialização e adequação de produtos ao perfil do cliente"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Bancassurance"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Captação, intermediação e aplicação de recursos financeiros"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Consórcio"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Educação financeira e proteção do consumidor de produtos e serviços financeiros"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Instituições financeiras e Instituições de Pagamento: conceitos, tipos, funções e operações"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Mercado financeiro e de capitais: conceitos básicos e principais instrumentos"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Noções de seguros: conceitos, princípios, participantes e modalidades (pessoais e empresariais)"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Open Finance, Pix, meios eletrônicos de pagamento e inovação"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Política monetária, Copom, taxas de juros, inflação e indicadores econômicos"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Portabilidade"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Prevenção à lavagem de dinheiro e ao financiamento do terrorismo; COAF"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Previdência complementar aberta"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Produtos e serviços bancários: contas, meios de pagamento, crédito, investimentos, cartões e canais de atendimento"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Regulação e supervisão dos mercados financeiro e securitário"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Resolução CMN nº 4.966/2021"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Sistema Financeiro Nacional: estrutura, órgãos normativos, supervisores e operadores"
  },
  {
    "subject": "Conhecimentos Bancários/Securitários",
    "topic": "Títulos de capitalização"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Compliance: conceito, objetivos, controles internos, gestão de riscos, canais de denúncia e programas de integridade"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Desenvolvimento sustentável, Agenda 2030 e ODS"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "ESG aplicado ao setor financeiro"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "ESG: conceitos, fundamentos e aplicação nas organizações"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Ética e moral: conceitos, princípios e aplicação no ambiente organizacional"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Ética no serviço público e nas instituições financeiras"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Governança corporativa: conceitos, princípios e boas práticas"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Integridade, transparência, responsabilidade e conflitos de interesse"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Prevenção e combate à corrupção, fraudes e lavagem de dinheiro"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Proteção de dados pessoais e privacidade; noções da LGPD"
  },
  {
    "subject": "Ética, Compliance e ESG",
    "topic": "Sustentabilidade e responsabilidade socioambiental corporativa"
  },
  {
    "subject": "Informática e Comportamentos Digitais",
    "topic": "Google Workspace: Gmail, Drive, Docs, Sheets, Slides, Forms, Calendar, Meet e Chat"
  },
  {
    "subject": "Informática e Comportamentos Digitais",
    "topic": "IA no banco: análise de crédito, prevenção à fraude, atendimento, riscos, vieses, explicabilidade, governança, segurança, LGPD e decisões automatizadas"
  },
  {
    "subject": "Informática e Comportamentos Digitais",
    "topic": "Informática básica: hardware, software, sistemas operacionais (Windows e Linux básico, últimas versões), internet, intranet, navegadores, buscadores, e-mail, nuvem, redes, aplicativos de escritório"
  },
  {
    "subject": "Informática e Comportamentos Digitais",
    "topic": "Inteligência Artificial: conceitos básicos, aprendizado de máquina, IA generativa, automação, chatbots, PLN, Gemini no Google Workspace"
  },
  {
    "subject": "Informática e Comportamentos Digitais",
    "topic": "LGPD no setor bancário: cadastro, análise de crédito, prevenção à fraude, compartilhamento de dados, proteção do crédito e decisões automatizadas"
  },
  {
    "subject": "Informática e Comportamentos Digitais",
    "topic": "LGPD: fundamentos, princípios, bases legais, direitos dos titulares, dados sensíveis, agentes de tratamento, encarregado, segurança, responsabilidade e sanções"
  },
  {
    "subject": "Informática e Comportamentos Digitais",
    "topic": "Segurança da informação: senhas, autenticação, vírus, malware, phishing, engenharia social, privacidade e boas práticas corporativas"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Compreensão e interpretação de textos de gêneros variados"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Concordância nominal e verbal"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Conectivos"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Coordenação e subordinação"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Correlação de tempos e modos verbais"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Denotação e conotação"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Discurso direto, indireto e indireto livre"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Elementos estruturais e processos de formação de palavras"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Emprego do sinal indicativo de crase"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Figuras de linguagem"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Flexão nominal e verbal"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Intertextualidade"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Morfossintaxe"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Ortografia e acentuação"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Pontuação"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Pronomes"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Redação: confronto e reconhecimento de frases corretas e incorretas; organização e reorganização de orações e períodos; equivalência e transformação de estruturas"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Regência nominal e verbal"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Relação do texto com seu contexto histórico"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Sinonímia e antonímia"
  },
  {
    "subject": "Língua Portuguesa",
    "topic": "Vozes do verbo"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Análise de financiamentos e empréstimos"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Cálculo financeiro aplicado a crédito e investimentos"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Capitalização e desconto simples e composto"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Fluxo de caixa e equivalência de capitais"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Juros simples e compostos"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Matemática financeira aplicada ao mercado financeiro e bancário"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Razão, proporção, porcentagem e variação percentual"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Séries de pagamentos (anuidades) e sistemas de amortização"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Taxas: nominal, efetiva, proporcional, equivalente e real"
  },
  {
    "subject": "Matemática Financeira",
    "topic": "Valor presente e valor futuro"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Contagem: princípios multiplicativo e aditivo, permutações e combinações simples"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Estrutura lógica de relações arbitrárias (pessoas, lugares, objetos ou eventos fictícios); deduzir novas informações e avaliar as condições"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Frações e operações com frações"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Leitura e interpretação de gráficos (histogramas, setores, infográficos) e tabelas"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Lógica das situações: raciocínio verbal, matemático e sequencial; orientação espacial e temporal; formação de conceitos; discriminação de elementos"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Noções de Estatística: tendência central (moda, mediana, média simples e ponderada) e dispersão (desvio médio, amplitude, variância, desvio padrão)"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Números inteiros e racionais: operações, expressões numéricas, múltiplos e divisores, problemas"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Porcentagem: acréscimos, descontos e problemas"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Processo lógico que, de um conjunto de hipóteses, conduz a conclusões válidas"
  },
  {
    "subject": "Matemática/Raciocínio Lógico e Quantitativo",
    "topic": "Razões e proporções; divisão em partes proporcionais; regra de três"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Análise e interpretação de indicadores estatísticos"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Aplicações em contextos financeiros, econômicos e organizacionais"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Conceitos básicos de estatística e análise de dados"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Distribuições de frequência e distribuição normal"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Medidas de tendência central: média, mediana e moda"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Organização, representação e interpretação de dados em tabelas e gráficos"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "População, amostra e técnicas de amostragem"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Probabilidade condicional e independência de eventos"
  },
  {
    "subject": "Noções de Probabilidade e Estatística",
    "topic": "Probabilidade: conceitos fundamentais, eventos, espaço amostral e cálculo"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Atendimento ao cliente: conceitos, princípios, qualidade, excelência e satisfação"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Canais de atendimento e transformação digital no setor bancário"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Comunicação interpessoal, relacionamento e técnicas de atendimento presencial e digital"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Educação financeira e orientação ao cliente"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Ética, transparência e responsabilidade no atendimento e na oferta"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Gestão do relacionamento com clientes (CRM)"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Marketing de relacionamento e experiência do cliente"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Negociação: conceitos, etapas, estratégias e técnicas"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Perfil, necessidades e comportamento do consumidor de produtos financeiros"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Produtos e serviços bancários: características, benefícios e adequação ao perfil"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Prospecção, fidelização e retenção de clientes"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Resolução de conflitos, tratamento de reclamações e mediação"
  },
  {
    "subject": "Vendas, Negociação e Atendimento",
    "topic": "Técnicas de vendas e pós-venda"
  }
];
  assert.equal(catalog.length, 110);
  for (const { subject, topic } of catalog) {
    const lesson = getLesson(subject, { title: topic });
    const headings = lesson.sections.map(([heading]) => heading);
    assert.ok(headings.length >= 3, `aula sem desenvolvimento suficiente: ${subject} — ${topic}`);
    assert.ok(!headings.includes('Aplicação ao tópico do edital'), `fallback genérico usado: ${subject} — ${topic}`);
    assert.ok(lesson.example && lesson.example.length > 20, `exemplo ausente: ${subject} — ${topic}`);
    assert.ok(lesson.videoUrl && (lesson.videoUrl.includes('youtube.com/watch?v=') || (lesson.videoUrl.includes('khanacademy.org/') && lesson.videoUrl.includes('/v/'))), `videoaula direta ausente: ${subject} — ${topic}`);
  }
});

test('guias de relacionamento e atendimento têm desenvolvimento operacional', () => {
  const cases = [
    {
      subject: 'Vendas, Negociação e Atendimento',
      title: 'Gestão do relacionamento com clientes (CRM)',
      expected: ['CRM operacional, analítico e colaborativo', 'Jornada, funil e ciclo de vida', 'Governança, qualidade e LGPD'],
      keywords: ['churn', 'Customer Relationship Management', 'menor privilégio'],
    },
    {
      subject: 'Vendas, Negociação e Atendimento',
      title: 'Marketing de relacionamento e experiência do cliente',
      expected: ['Transação x relacionamento', 'Multicanalidade e omnicanalidade', 'Métricas de experiência'],
      keywords: ['CSAT', 'CES', 'retenção'],
    },
    {
      subject: 'Vendas, Negociação e Atendimento',
      title: 'Resolução de conflitos, tratamento de reclamações e mediação',
      expected: ['Escuta ativa e comunicação', 'Tratamento de reclamação em etapas', 'Prevenção e melhoria contínua'],
      keywords: ['causa raiz', 'Ouvidoria', 'critérios objetivos'],
    },
    {
      subject: 'Vendas, Negociação e Atendimento',
      title: 'Canais de atendimento e transformação digital no setor bancário',
      expected: ['Multicanalidade x omnicanalidade', 'Inclusão e acessibilidade', 'Segurança, autenticação e fraude'],
      keywords: ['correspondentes', 'continuidade', 'credenciais'],
    },
    {
      subject: 'Vendas, Negociação e Atendimento',
      title: 'Técnicas de vendas e pós-venda',
      expected: ['Abordagem e diagnóstico', 'Objeções e negociação', 'Adequação e conduta ética'],
      keywords: ['manifestação livre', 'suitability', 'custos'],
    },
  ];

  for (const item of cases) {
    const lesson = getLesson(item.subject, { title: item.title });
    const headings = lesson.sections.map(([heading]) => heading);
    const content = [lesson.intro, ...lesson.sections.map(([, body]) => body)].join(' ').toLowerCase();
    assert.ok(headings.length >= 7, `desenvolvimento insuficiente: ${item.title}`);
    for (const heading of item.expected) {
      assert.ok(headings.some((actual) => actual.includes(heading)), `seção ausente em ${item.title}: ${heading}`);
    }
    for (const keyword of item.keywords) {
      assert.ok(content.includes(keyword.toLowerCase()), `conceito ausente em ${item.title}: ${keyword}`);
    }
    assert.ok(lesson.example && lesson.example.length > 80, `exemplo insuficiente: ${item.title}`);
  }
});
