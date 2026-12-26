import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from './lesson-content.test-helper.js';

// Títulos copiados da relação de tópicos publicados no Supabase em 22/12/2026.
// Esta suíte é somente de leitura: não altera tópicos, questões ou dados.
const publishedSyllabus = [
['Língua Portuguesa', [
'Ortografia e acentuação',
'Emprego do sinal indicativo de crase',
'Compreensão e interpretação de textos de gêneros variados',
'Relação do texto com seu contexto histórico',
'Denotação e conotação',
'Discurso direto, indireto e indireto livre',
'Intertextualidade',
'Figuras de linguagem',
'Morfossintaxe',
'Elementos estruturais e processos de formação de palavras',
'Sinonímia e antonímia',
'Pontuação',
'Pronomes',
'Concordância nominal e verbal',
'Flexão nominal e verbal',
'Vozes do verbo',
'Correlação de tempos e modos verbais',
'Regência nominal e verbal',
'Coordenação e subordinação',
'Conectivos',
'Redação: confronto e reconhecimento de frases corretas e incorretas; organização e reorganização de orações e períodos; equivalência e transformação de estruturas',
]],
['Matemática/Raciocínio Lógico e Quantitativo', [
'Estrutura lógica de relações arbitrárias (pessoas, lugares, objetos ou eventos fictícios); deduzir novas informações e avaliar as condições',
'Lógica das situações: raciocínio verbal, matemático e sequencial; orientação espacial e temporal; formação de conceitos; discriminação de elementos',
'Processo lógico que, de um conjunto de hipóteses, conduz a conclusões válidas',
'Números inteiros e racionais: operações, expressões numéricas, múltiplos e divisores, problemas',
'Frações e operações com frações',
'Razões e proporções; divisão em partes proporcionais; regra de três',
'Porcentagem: acréscimos, descontos e problemas',
'Noções de Estatística: tendência central (moda, mediana, média simples e ponderada) e dispersão (desvio médio, amplitude, variância, desvio padrão)',
'Leitura e interpretação de gráficos (histogramas, setores, infográficos) e tabelas',
'Contagem: princípios multiplicativo e aditivo, permutações e combinações simples',
]],
['Atualidades do Mercado Financeiro', [
'Sistema Financeiro Nacional: estrutura, órgãos normativos, supervisores e operadores',
'Política monetária, Copom, Selic, inflação e taxas de juros, com seus impactos na economia',
'Mercado financeiro e de capitais: conceitos, produtos, serviços e indicadores',
'Open Finance, Pix, moedas digitais, inovação e transformação digital',
'Fintechs, bancos digitais, instituições de pagamento e tendências do setor bancário',
'Educação financeira, inclusão financeira e proteção do consumidor financeiro',
'Finanças sustentáveis e ESG no mercado financeiro',
'Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro',
'Atualidades e tendências do mercado financeiro brasileiro',
]],
['Ética, Compliance e ESG', [
'Ética e moral: conceitos, princípios e aplicação no ambiente organizacional',
'Ética no serviço público e nas instituições financeiras',
'Integridade, transparência, responsabilidade e conflitos de interesse',
'Governança corporativa: conceitos, princípios e boas práticas',
'Compliance: conceito, objetivos, controles internos, gestão de riscos, canais de denúncia e programas de integridade',
'Prevenção e combate à corrupção, fraudes e lavagem de dinheiro',
'Proteção de dados pessoais e privacidade; noções da LGPD',
'ESG: conceitos, fundamentos e aplicação nas organizações',
'Sustentabilidade e responsabilidade socioambiental corporativa',
'ESG aplicado ao setor financeiro',
'Desenvolvimento sustentável, Agenda 2030 e ODS',
'Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)',
]],
['Conhecimentos Bancários/Securitários', [
'Sistema Financeiro Nacional: estrutura, órgãos normativos, supervisores e operadores',
'Instituições financeiras e Instituições de Pagamento: conceitos, tipos, funções e operações',
'Produtos e serviços bancários: contas, meios de pagamento, crédito, investimentos, cartões e canais de atendimento',
'Captação, intermediação e aplicação de recursos financeiros',
'Mercado financeiro e de capitais: conceitos básicos e principais instrumentos',
'Política monetária, Copom, taxas de juros, inflação e indicadores econômicos',
'Open Finance, Pix, meios eletrônicos de pagamento e inovação',
'Prevenção à lavagem de dinheiro e ao financiamento do terrorismo; COAF',
'Educação financeira e proteção do consumidor de produtos e serviços financeiros',
'Noções de seguros: conceitos, princípios, participantes e modalidades (pessoais e empresariais)',
'Previdência complementar aberta',
'Títulos de capitalização',
'Bancassurance',
'Consórcio',
'Regulação e supervisão dos mercados financeiro e securitário',
'Atendimento, comercialização e adequação de produtos ao perfil do cliente',
'Portabilidade',
'Resolução CMN nº 4.966/2021',
]],
['Matemática Financeira', [
'Razão, proporção, porcentagem e variação percentual',
'Juros simples e compostos',
'Taxas: nominal, efetiva, proporcional, equivalente e real',
'Capitalização e desconto simples e composto',
'Valor presente e valor futuro',
'Séries de pagamentos (anuidades) e sistemas de amortização',
'Fluxo de caixa e equivalência de capitais',
'Cálculo financeiro aplicado a crédito e investimentos',
'Análise de financiamentos e empréstimos',
'Matemática financeira aplicada ao mercado financeiro e bancário',
]],
['Noções de Probabilidade e Estatística', [
'Conceitos básicos de estatística e análise de dados',
'População, amostra e técnicas de amostragem',
'Organização, representação e interpretação de dados em tabelas e gráficos',
'Medidas de tendência central: média, mediana e moda',
'Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação',
'Probabilidade: conceitos fundamentais, eventos, espaço amostral e cálculo',
'Probabilidade condicional e independência de eventos',
'Distribuições de frequência e distribuição normal',
'Análise e interpretação de indicadores estatísticos',
'Aplicações em contextos financeiros, econômicos e organizacionais',
]],
['Informática e Comportamentos Digitais', [
'LGPD: fundamentos, princípios, bases legais, direitos dos titulares, dados sensíveis, agentes de tratamento, encarregado, segurança, responsabilidade e sanções',
'LGPD no setor bancário: cadastro, análise de crédito, prevenção à fraude, compartilhamento de dados, proteção do crédito e decisões automatizadas',
'Informática básica: hardware, software, sistemas operacionais (Windows e Linux básico, últimas versões), internet, intranet, navegadores, buscadores, e-mail, nuvem, redes, aplicativos de escritório',
'Segurança da informação: senhas, autenticação, vírus, malware, phishing, engenharia social, privacidade e boas práticas corporativas',
'Google Workspace: Gmail, Drive, Docs, Sheets, Slides, Forms, Calendar, Meet e Chat',
'Inteligência Artificial: conceitos básicos, aprendizado de máquina, IA generativa, automação, chatbots, PLN, Gemini no Google Workspace',
'IA no banco: análise de crédito, prevenção à fraude, atendimento, riscos, vieses, explicabilidade, governança, segurança, LGPD e decisões automatizadas',
]],
['Vendas, Negociação e Atendimento', [
'Atendimento ao cliente: conceitos, princípios, qualidade, excelência e satisfação',
'Comunicação interpessoal, relacionamento e técnicas de atendimento presencial e digital',
'Perfil, necessidades e comportamento do consumidor de produtos financeiros',
'Técnicas de vendas e pós-venda',
'Prospecção, fidelização e retenção de clientes',
'Negociação: conceitos, etapas, estratégias e técnicas',
'Gestão do relacionamento com clientes (CRM)',
'Marketing de relacionamento e experiência do cliente',
'Produtos e serviços bancários: características, benefícios e adequação ao perfil',
'Ética, transparência e responsabilidade no atendimento e na oferta',
'Resolução de conflitos, tratamento de reclamações e mediação',
'Canais de atendimento e transformação digital no setor bancário',
'Educação financeira e orientação ao cliente',
]],
];

test('Revisão aprofundada: os 110 tópicos publicados geram aulas completas', () => {
  let checked = 0;
  for (const [subject, topics] of publishedSyllabus) {
    for (const title of topics) {
      const lesson = getLesson(subject, { title });
      assert.ok(lesson?.intro, `Introdução ausente: ${subject} — ${title}`);
      assert.ok(Array.isArray(lesson.sections) && lesson.sections.length >= 6, `Desenvolvimento insuficiente: ${subject} — ${title}`);
      assert.ok(lesson.sections.every(section => Array.isArray(section) && section.length === 2 && section[0] && section[1]), `Seção malformada: ${subject} — ${title}`);
      const numbered = lesson.sections.map(([heading]) => heading.match(/^([0-9]+)[.]/)?.[1]).filter(Boolean);
      assert.equal(new Set(numbered).size, numbered.length, `Numeração repetida: ${subject} — ${title}`);
      assert.ok(lesson.example, `Exemplo ausente: ${subject} — ${title}`);
      assert.ok(lesson.videoUrl, `Videoaula ausente: ${subject} — ${title}`);
      assert.ok(!lesson.videoUrl.includes('youtube.com/results?search_query='), `Videoaula genérica de busca: ${subject} — ${title}`);
      checked++;
    }
  }
  assert.equal(checked, 110);
});


test('M04: os 12 tópicos de Ética, Compliance e ESG têm desenvolvimento específico', () => {
  const cases = [
    ['Ética e moral: conceitos, princípios e aplicação no ambiente organizacional', /integridade, honestidade|legalidade é requisito mínimo/i],
    ['Governança corporativa: conceitos, princípios e boas práticas', /transparência, equidade|segregação de funções/i],
    ['Compliance: conceito, objetivos, controles internos, gestão de riscos, canais de denúncia e programas de integridade', /comprometimento da alta administração|risco residual/i],
    ['ESG: conceitos, fundamentos e aplicação nas organizações', /E — Ambiental|G — Governança/i],
    ['Desenvolvimento sustentável, Agenda 2030 e ODS', /17 Objetivos de Desenvolvimento Sustentável|três dimensões/i],
    ['Ética no serviço público e nas instituições financeiras', /interesse público e finalidade|impessoalidade e igualdade/i],
    ['Integridade, transparência, responsabilidade e conflitos de interesse', /conflito real, potencial ou aparente|accountability/i],
    ['Prevenção e combate à corrupção, fraudes e lavagem de dinheiro', /Lei nº 12\.846\/2013|colocação.*ocultação.*integração/i],
    ['Proteção de dados pessoais e privacidade; noções da LGPD', /bases legais|direitos do titular|decisões automatizadas/i],
    ['ESG aplicado ao setor financeiro', /riscos físicos e de transição|greenwashing/i],
    ['Sustentabilidade e responsabilidade socioambiental corporativa', /gestão de impactos|cadeia de fornecedores/i],
    ['Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)', /página institucional atual enumera 22 princípios|Títulos II e III/i],
  ];
  for (const [title, expected] of cases) {
    const lesson = getLesson('Ética, Compliance e ESG', { title });
    assert.ok(lesson, `Aula ausente: ${title}`);
    assert.ok(lesson.sections.length >= 6, `Desenvolvimento insuficiente: ${title}`);
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Conteúdo específico ausente: ${title}`);
    assert.ok(lesson.example, `Exemplo aplicado ausente: ${title}`);
    assert.ok(lesson.videoUrl, `Videoaula complementar ausente: ${title}`);
    assert.match(lesson.videoUrl, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/, `Videoaula não é link direto: ${title}`);
  }
});

test('updates PLD reporting thresholds under BCB Resolution 591/2026', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Prevenção à lavagem de dinheiro e ao financiamento do terrorismo; COAF',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução BCB nº 591\/2026/);
  assert.match(text, /depósitos\/aportes ou saques em espécie de R\$ 50 mil ou mais/);
  assert.match(text, /operações de câmbio com entrega ou recebimento de moeda estrangeira em espécie de US\$ 10 mil/);
  assert.match(text, /transferências de ativos virtuais para ou de carteiras autocustodiadas de US\$ 10 mil/);
  assert.match(text, /até o dia útil seguinte à operação ou ao provisionamento/);
  assert.match(text, /comunicação ao Coaf até o dia útil seguinte à decisão/);
  assert.match(text, /monitoramento e a seleção \(art\. 39, parágrafo único\) não podem exceder 45 dias/);
  assert.match(text, /análise \(art\. 43, § 1º\) não pode exceder 45 dias/);
  assert.match(text, /conservados por pelo menos dez anos/);

  assert.match(text, /primeiro dia útil de janeiro de 2027/);
});

test('tracks the Open Finance changes in Joint Resolution 21/2026', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Open Finance, Pix, moedas digitais, inovação e transformação digital',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução Conjunta nº 21\/2026/);
  assert.match(text, /publicada no DOU de 26\/10\/2026 e vigente desde a publicação/);
  assert.match(text, /relação de entidades parceiras deveria ser enviada ao BCB até 1º\/12\/2026/);
  assert.match(text, /instituição integradora e entidade parceira/);
  assert.match(text, /fluxos de aprovação desacoplados/);
  assert.match(text, /consentimento do cliente de forma expressa e relativamente a cada entidade parceira/);
  assert.match(text, /instituição transmissora de dados ou detentora de conta não pode propor ao cliente a revogação do consentimento/);
  assert.match(text, /fundada suspeita de fraude/);
  assert.match(text, /considerar o consentimento sem efeito/);
  assert.match(text, /auditor independente registrado na CVM/);
  assert.match(text, /eliminação dos dados ao término/);
  assert.match(text, /engenharia reversa/);
  assert.match(text, /confiabilidade, integridade, disponibilidade, segurança, desempenho e sigilo/);
  assert.match(text, /conformidade, auditoria interna e comitê de risco/);
  assert.match(text, /numero=21&tipo=Resolu/);
});

test('updates Pix MED deadlines and distinguishes MED 2.0 from the previous flow', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Open Finance, Pix, moedas digitais, inovação e transformação digital',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /até 80 dias da data do Pix/i);
  assert.match(text, /analisam as notificações em até 7 dias/i);
  assert.match(text, /rastrear o caminho dos recursos transferidos/i);
  assert.match(text, /até 48 horas para devolução/i);
  assert.match(text, /não há garantia de recuperação/i);
  assert.match(text, /prazo de até 11 dias para solicitações procedentes com recursos disponíveis/i);
  assert.doesNotMatch(text, /96 horas|por até 90 dias/i);
});

test('dates the December 2026 Selic snapshot and directs candidates to recheck it', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Política monetária, Copom, Selic, inflação e taxas de juros, com seus impactos na economia',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /13,75% ao ano desde 10\/12\/2026/);
  assert.match(text, /Comunicado BCB nº 46\.470\/2026/);
  assert.match(text, /confira o histórico oficial do Banco Central novamente perto da prova/i);
});

test('uses an up-to-date Open Finance and Pix interview for M03', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Open Finance, Pix, moedas digitais, inovação e transformação digital',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=1L37pWJapgc');
  assert.match(lesson.videoLabel, /Open Finance, regulação, Pix e portabilidade/);
  assert.match(lesson.videoDescription, /chefe de subunidade do Banco Central responsável por Open Finance/);
  assert.match(lesson.videoDescription, /Drex, estágio atual do piloto e alterações regulatórias posteriores à gravação são complementados na teoria/);
});

test('uses a macro and geopolitical scenario video for the economic-scenario topic', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=o0n7CQk1EMM');
  assert.match(lesson.videoLabel, /riscos geopolíticos, dólar e política monetária/);
  assert.match(lesson.videoDescription, /expectativas de PIB e IPCA/);
  assert.match(lesson.videoDescription, /Relatório de Política Monetária do BCB de dezembro\/2026/);
});

test('includes December 2026 BCB inflation projections and distinguishes them from targets', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', { title: 'Cenários econômico e geopolítico' });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Relatório de Política Monetária de dezembro de 2026/);
  assert.match(text, /IPCA de 5,5% para 2026, 5,1% para 2027 e 3,6% no segundo trimestre de 2028/);
  assert.match(text, /PIB para 1,7% em 2026 e 0,7% em 2027/);
  assert.match(text, /Focus para o IPCA estavam em 5,2% para 2026 e 5,3% para 2027/);
  assert.match(text, /não se confundem com a meta de inflação nem constituem compromisso de decisão futura do Copom/);
  assert.match(text, /expectativas do mercado coletadas no Focus/);
  assert.match(text, /publicacoes\/rpm\/202612/);
});

test('Revisão normativa: o tópico de moedas digitais informa o estágio atual do Drex', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Open Finance, Pix, moedas digitais, inovação e transformação digital',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(text, /Drex/i);
  assert.match(text, /fase 2 do piloto foi encerrada/i);
  assert.match(text, /operações do piloto são simuladas/i);
  assert.match(text, /não confunda.*Drex com Pix/i);
});

test('Revisão normativa: o Guia de Conduta Ética contempla os princípios oficiais do Banestes', () => {
  const lesson = getLesson('Ética, Compliance e ESG', {
    title: 'Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ').toLowerCase();
  for (const principle of [
    'probidade', 'prudência', 'idoneidade', 'temperança', 'respeito', 'responsabilidade',
    'lealdade', 'aptidão', 'capacitação', 'legalidade', 'transparência', 'discrição',
    'sigilo', 'hierarquia', 'igualdade de tratamento', 'exercício adequado do cargo',
    'uso apropriado do tempo de trabalho', 'zelo', 'cooperação', 'tolerância',
    'liberdade de expressão', 'administração financeira pessoal',
  ]) assert.ok(text.includes(principle), `Princípio ausente no Guia Banestes: ${principle}`);
  assert.match(text, /27 princípios/);
  for (const additional of ['integridade', 'equidade', 'confiança', 'excelência', 'sustentabilidade']) {
    assert.ok(text.includes(additional), `Princípio da íntegra do Guia ausente: ${additional}`);
  }
  assert.match(text, /nepotismo|favoritismo/i);
  assert.match(text, /assédio.*moral, sexual/i);
});

test('Revisão normativa: a Resolução CMN 4.966 considera a alteração de 2026', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Resolução CMN nº 4.966/2021',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(text, /Resolução CMN nº 5\.346\/2026/);
  assert.match(text, /31\/12\/2027/);
  assert.match(text, /30\/06\/2027/);
  assert.match(text, /1º\/01\/2028/);
  assert.match(text, /Capítulo V/i);
});

test('Revisão aprofundada: Google Workspace cobre os nove aplicativos do edital', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', {
    title: 'Google Workspace: Gmail, Drive, Docs, Sheets, Slides, Forms, Calendar, Meet e Chat',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ').toLowerCase();
  for (const app of ['gmail', 'drive', 'docs', 'sheets', 'slides', 'forms', 'calendar', 'meet', 'chat']) {
    assert.ok(text.includes(app), `Aplicativo do Workspace sem explicação: ${app}`);
  }
  assert.match(text, /leitor visualiza, comentarista pode comentar e editor altera/);
  assert.match(text, /referências relativas/);
  assert.match(text, /autenticação multifator/);
});

test('Revisão aprofundada: IA distingue modalidades, aplicações e riscos do edital', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', {
    title: 'Inteligência Artificial: conceitos básicos, aprendizado de máquina, IA generativa, automação, chatbots, PLN, Gemini no Google Workspace',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ').toLowerCase();
  for (const concept of ['supervisionado', 'não supervisionado', 'reforço', 'pln', 'chatbots', 'gemini', 'alucinação', 'viés', 'lgpd']) {
    assert.ok(text.includes(concept), `Conceito de IA ausente: ${concept}`);
  }
  assert.match(text, /art\. 20/);
});

test('Revisão aprofundada: os tópicos de Português recebem complementos específicos, não blocos genéricos', () => {
  const crase = getLesson('Língua Portuguesa', { title: 'Emprego do sinal indicativo de crase' });
  const craseText = crase.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(craseText, /regência como ponto de partida/i);
  assert.match(craseText, /crase facultativa/i);
  assert.doesNotMatch(craseText, /leitura global e arquitetura textual/i);

  const connectors = getLesson('Língua Portuguesa', { title: 'Conectivos' });
  const connectorText = connectors.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(connectorText, /causa, explicação e consequência/i);
  assert.match(connectorText, /condição, finalidade e tempo/i);
  assert.doesNotMatch(connectorText, /leitura global e arquitetura textual/i);
});

test('Revisão aprofundada: Atualidades do Mercado Financeiro tem complementos específicos por tópico', () => {
  const cases = [
    ['Sistema Financeiro Nacional: estrutura, órgãos normativos, supervisores e operadores', /órgãos normativos e supervisores|operadores e autorizações/i],
    ['Política monetária, Copom, Selic, inflação e taxas de juros, com seus impactos na economia', /meta Selic e taxa efetiva|juros nominais e reais/i],
    ['Mercado financeiro e de capitais: conceitos, produtos, serviços e indicadores', /mercado primário e secundário|produtos e riscos/i],
    ['Open Finance, Pix, moedas digitais, inovação e transformação digital', /Open Finance não é Pix|MED e limites da devolução|Drex e CBDC/i],
    ['Fintechs, bancos digitais, instituições de pagamento e tendências do setor bancário', /instituição de pagamento x banco|fintech não é categoria regulatória/i],
    ['Educação financeira, inclusão financeira e proteção do consumidor financeiro', /acesso, uso e qualidade|superendividamento e proteção/i],
    ['Finanças sustentáveis e ESG no mercado financeiro', /materialidade e riscos|greenwashing e evidência/i],
    ['Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro', /commodities e cadeias produtivas|câmbio e fluxo de capitais/i],
    ['Atualidades e tendências do mercado financeiro brasileiro', /digitalização e novos serviços|ativos digitais e tokenização/i],
  ];
  for (const [title, expected] of cases) {
    const lesson = getLesson('Atualidades do Mercado Financeiro', { title });
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Aprofundamento específico ausente: ${title}`);
    assert.doesNotMatch(text, /arquitetura institucional e competências/i);
  }
});

test('Revisão aprofundada: Ética, Compliance e ESG recebe complementos específicos em todos os tópicos', () => {
  const cases = [
    ['Ética e moral: conceitos, princípios e aplicação no ambiente organizacional', /juízo ético e decisão|princípios em tensão/i],
    ['Ética no serviço público e nas instituições financeiras', /princípios constitucionais|deveres no atendimento/i],
    ['Integridade, transparência, responsabilidade e conflitos de interesse', /conflito real, potencial e aparente|tratamento do conflito/i],
    ['Governança corporativa: conceitos, princípios e boas práticas', /conselho e diretoria|três linhas/i],
    ['Compliance: conceito, objetivos, controles internos, gestão de riscos, canais de denúncia e programas de integridade', /ciclo de gestão de riscos|programa de integridade/i],
    ['Prevenção e combate à corrupção, fraudes e lavagem de dinheiro', /lei anticorrupção|lavagem de dinheiro|deveres de prevenção/i],
    ['Proteção de dados pessoais e privacidade; noções da LGPD', /agentes de tratamento|bases legais e dados sensíveis/i],
    ['ESG: conceitos, fundamentos e aplicação nas organizações', /materialidade|greenwashing e evidência/i],
    ['Sustentabilidade e responsabilidade socioambiental corporativa', /externalidades e impactos|risco climático/i],
    ['ESG aplicado ao setor financeiro', /risco socioambiental e climático|produtos sustentáveis/i],
    ['Desenvolvimento sustentável, Agenda 2030 e ODS', /os 17 ODS|interdependência/i],
    ['Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)', /aplicação dos princípios|conflitos e relações/i],
  ];
  for (const [title, expected] of cases) {
    const lesson = getLesson('Ética, Compliance e ESG', { title });
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Aprofundamento específico ausente: ${title}`);
    assert.doesNotMatch(text, /leitura global e arquitetura textual/i);
  }
});

test('uses FEBRABAN material on free choice and tied sales for ethical banking offers', () => {
  const lesson = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Ética, transparência e responsabilidade no atendimento e na oferta',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=6I2F-1Wtkxo');
  assert.match(lesson.videoLabel, /FEBRABAN.*liberdade de contratação e venda casada/i);
  assert.match(lesson.videoDescription, /liberdade de escolha na contratação de produtos e serviços bancários/i);
});

test('uses the Banestes-specific ethics lesson for the Banestes Code of Conduct topic', () => {
  const lesson = getLesson('Ética, Compliance e ESG', {
    title: 'Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=SKMrISMpiok');
  assert.match(lesson.videoLabel, /Ética, Compliance e ESG no Banestes/i);
  assert.match(lesson.videoDescription, /Guia de Conduta|Banestes/i);
});

test('uses a direct exam-focused video for basic IT instead of a course catalogue', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', {
    title: 'Informática básica: hardware, software, sistemas operacionais (Windows e Linux básico, últimas versões), internet, intranet, navegadores, buscadores, e-mail, nuvem, redes, aplicativos de escritório',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=Di-mj4o3CTY');
  assert.match(lesson.videoDescription, /sistemas operacionais, editores de planilhas, textos e apresentações, redes, segurança da informação, hardware e software/i);
  assert.match(lesson.videoDescription, /Publicada em 2019/i);
});

test('dates the Banestes PRSAC policy update in the financial ESG lesson', () => {
  const lesson = getLesson('Ética, Compliance e ESG', {
    title: 'ESG aplicado ao setor financeiro',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Política de Responsabilidade Social, Ambiental e Climática \(PRSAC\) foi atualizada em 25\/09\/2026/);
  assert.match(text, /ri\.banestes\.com\.br\/governanca-corporativa\/politicas-codigos-e-estatuto-social/);
  assert.match(text, /Resolução CMN nº 4\.945\/2021/);
  assert.match(text, /ela exclui administradoras de consórcio, instituições de pagamento/);
  assert.match(text, /alcança instituições dos segmentos S1 a S4/);

  assert.match(text, /Resolução BCB nº 586\/2026/);
  assert.match(text, /a partir de 1º\/01\/2027/);
  assert.match(text, /data-base de 31 de dezembro e prazo máximo de 90 dias/);
  assert.match(text, /S1, S2 e S3 devem divulgar todas as tabelas obrigatórias/);
  assert.match(text, /S4 está sujeito às tabelas I, XI e XII/);
  assert.match(text, /S3 deve divulgar antes dessa data as tabelas I, III e IV/);
  assert.match(text, /S4 deve divulgar a tabela I, podendo postergar as tabelas XI e XII/);
  assert.match(text, /a partir da data-base de 31\/12\/2028/);
  assert.match(text, /IN BCB nº 772\/2026/);

});

test('Revisão normativa: seguros considera a Lei 15.040/2024 já vigente', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Noções de seguros: conceitos, princípios, participantes e modalidades (pessoais e empresariais)',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(text, /Lei nº 15\.040\/2024/);
  assert.match(text, /11\/12\/2025/);
  assert.match(text, /30 dias/);
  assert.match(text, /documentos complementares/i);
  assert.match(text, /art\. 86, § 4º/);
  assert.match(text, /não pode inovar posteriormente o fundamento/i);
  assert.match(text, /suspensão só pode ocorrer uma vez nos sinistros de seguros de veículos automotores/i);
  assert.match(text, /não inclua seguro de vida e integridade física nessa exceção do art\. 86/i);
  assert.match(text, /500 vezes o salário mínimo vigente/i);
  assert.match(text, /art\. 87, a seguradora tem até 30 dias para pagar/i);
  assert.match(text, /seguros de vida e integridade física e os demais seguros com importância segurada/i);
  assert.match(text, /120 dias/i);
  assert.match(text, /não são idênticos nos arts\. 86 e 87/i);
  assert.match(text, /art\. 77, parágrafo único/);
  assert.match(text, /art\. 83/);
  assert.match(text, /art\. 87, § 6º/);
  assert.match(text, /multa de 2%/);
  assert.match(text, /art\. 88/);
  assert.ok(lesson.sourceUrl?.includes('gov.br/susep'));
});

test('Revisão aprofundada: Matemática Financeira preserva fórmulas e distinções de regime', () => {
  const rates = getLesson('Matemática Financeira', {
    title: 'Taxas: nominal, efetiva, proporcional, equivalente e real',
  });
  const ratesText = rates.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(ratesText, /\(1\+i_nominal\)=\(1\+i_real\)\(1\+inflação\)/);
  assert.match(ratesText, /conversão é linear/);
  assert.match(ratesText, /taxas compostas equivalentes/i);

  const discount = getLesson('Matemática Financeira', {
    title: 'Capitalização e desconto simples e composto',
  });
  const discountText = discount.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(discountText, /desconto racional/i);
  assert.match(discountText, /desconto comercial/i);
  assert.match(discountText, /A=N\/\(1\+i\)\^n/);
});

test('Revisão aprofundada: Probabilidade e Estatística distingue população, amostra e eventos', () => {
  const dispersion = getLesson('Noções de Probabilidade e Estatística', {
    title: 'Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação',
  });
  const dispersionText = dispersion.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(dispersionText, /σ²=Σ\(x−μ\)²\/N/);
  assert.match(dispersionText, /s²=Σ\(x−x̄\)²\/\(n−1\)/);
  assert.match(dispersionText, /CV=/);

  const conditional = getLesson('Noções de Probabilidade e Estatística', {
    title: 'Probabilidade condicional e independência de eventos',
  });
  const conditionalText = conditional.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(conditionalText, /P\(A\|B\)=P\(A∩B\)\/P\(B\)/);
  assert.match(conditionalText, /mutuamente exclusivos/);
});

test('Revisão aprofundada: Vendas e Atendimento cobre CRM, negociação e pós-venda', () => {
  const crm = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Gestão do relacionamento com clientes (CRM)',
  });
  const crmText = crm.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(crmText, /histórico de (atendimento|interações)/i);
  assert.match(crmText, /churn/i);
  assert.match(crmText, /dados.*(corretos|exatos), atualizados/i);

  const negotiation = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Negociação: conceitos, etapas, estratégias e técnicas',
  });
  const negotiationText = negotiation.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(negotiationText, /BATNA/i);
  assert.match(negotiationText, /interesses/i);
  assert.match(negotiationText, /formalize condições/i);
});

test('Auditoria de videoaulas: os 110 tópicos apontam para URLs diretas de vídeo/aula', () => {
  const invalid = [];
  const directVideoUrl = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|live\/)|youtu\.be\/)|^https:\/\/pt\.khanacademy\.org\/math\/.+\/v\/[^/?#]+(?:[?#].*)?$/i;
  for (const [subject, topics] of publishedSyllabus) {
    for (const title of topics) {
      const lesson = getLesson(subject, { title });
      if (!directVideoUrl.test(lesson.videoUrl || '')) invalid.push({ subject, title, url: lesson.videoUrl || null });
      assert.ok(lesson.videoLabel && !/busca direcionada/i.test(lesson.videoLabel),
        `Rótulo de videoaula ausente ou genérico: ${subject} — ${title}`);
      assert.ok(lesson.videoDescription,
        `Descrição da videoaula ausente: ${subject} — ${title}`);
    }
  }
  assert.deepEqual(invalid, [], `Links não são URLs diretas de vídeo/aula: ${JSON.stringify(invalid)}`);
});

test('Revisão normativa: PGBL e VGBL refletem a Lei 14.803/2024', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Previdência complementar aberta',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(text, /Lei nº 14\.803\/2024/);
  assert.match(text, /até o momento da obtenção do benefício ou da requisição do primeiro resgate/i);
  assert.match(text, /irretratável/i);
  assert.match(text, /PGBL para PGBL; VGBL para VGBL/i);
  assert.match(text, /IR incide sobre o valor total recebido/i);
  assert.match(text, /IR incide.*rendimentos/i);
  assert.ok(lesson.sourceUrl?.includes('gov.br/susep'));
  assert.match(text, /até 12% dos rendimentos computados na base de cálculo anual/);
  assert.match(text, /contribuição também ao RGPS ou RPPS/);
  assert.match(text, /salvo exceção para aposentados e pensionistas/);
  assert.match(text, /IN Conjunta RFB\/PREVIC\/SUSEP nº 01\/2025/);
  assert.match(text, /Solução de Consulta Cosit nº 172\/2026/);
  assert.match(text, /idAto=142884/);
  assert.match(text, /153372/);
});

test('Peso 2 — Conhecimentos Bancários: os 18 tópicos recebem aprofundamento específico', () => {
  const topics = publishedSyllabus.find(([subject]) => /Conhecimentos Bancários/.test(subject))[1];
  assert.equal(topics.length, 18);
  for (const title of topics) {
    const lesson = getLesson('Conhecimentos Bancários/Securitários', { title });
    const sections = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(sections, /[1-5]\. /, `Complemento numerado ausente: ${title}`);
    assert.ok(lesson.sections.length >= 8, `Poucas seções após aprofundamento: ${title}`);
    const numbered = lesson.sections.map(([heading]) => heading.match(/^(\d+)\./)?.[1]).filter(Boolean);
    assert.equal(new Set(numbered).size, numbered.length, `Numeração repetida em: ${title}`);
  }
});

test('Peso 2 — Conhecimentos Bancários: distinções legais e regulatórias críticas', () => {
  const cases = [
    ['Instituições financeiras e Instituições de Pagamento: conceitos, tipos, funções e operações', /Lei nº 12\.865\/2013/],
    ['Produtos e serviços bancários: contas, meios de pagamento, crédito, investimentos, cartões e canais de atendimento', /FGC protege apenas instrumentos elegíveis/i],
    ['Mercado financeiro e de capitais: conceitos básicos e principais instrumentos', /mercado primário|mercado secundário/i],
    ['Prevenção à lavagem de dinheiro e ao financiamento do terrorismo; COAF', /Coaf|comunicação de suspeita/i],
    ['Noções de seguros: conceitos, princípios, participantes e modalidades (pessoais e empresariais)', /Lei nº 15\.040\/2024/],
    ['Previdência complementar aberta', /Lei nº 14\.803\/2024/],
    ['Títulos de capitalização', /cota de capitalização, cota de sorteio e cota de carregamento/i],
    ['Consórcio', /Lei nº 11\.795\/2008/],
    ['Resolução CMN nº 4.966/2021', /perdas esperadas/i],
  ];
  for (const [title, expected] of cases) {
    const lesson = getLesson('Conhecimentos Bancários/Securitários', { title });
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Distinção/regra crítica ausente em: ${title}`);
  }
});

test('Peso 2 — Matemática Financeira: os dez tópicos têm aprofundamento específico', () => {
  const topics = publishedSyllabus.find(([subject]) => subject === 'Matemática Financeira')[1];
  for (const title of topics) {
    const lesson = getLesson('Matemática Financeira', { title });
    assert.ok(lesson.sections.length >= 8, `Poucas seções: ${title}`);
    assert.ok(lesson.sections.some(([heading]) => /^1\./.test(heading)), `Guia específico ausente: ${title}`);
    const numbered = lesson.sections.map(([heading]) => heading.match(/^([0-9]+)[.]/)?.[1]).filter(Boolean);
    assert.equal(new Set(numbered).size, numbered.length, `Numeração repetida em: ${title}`);
  }
});
test('Peso 2 — Probabilidade e Estatística: fórmulas e distinções fundamentais', () => {
  const topics = publishedSyllabus.find(([subject]) => subject === 'Noções de Probabilidade e Estatística')[1];
  for (const title of topics) {
    const lesson = getLesson('Noções de Probabilidade e Estatística', { title });
    assert.ok(lesson.sections.length >= 8, `Poucas seções: ${title}`);
    assert.ok(lesson.sections.some(([heading]) => /^1\./.test(heading)), `Guia específico ausente: ${title}`);
    const numbered = lesson.sections.map(([heading]) => heading.match(/^([0-9]+)[.]/)?.[1]).filter(Boolean);
    assert.equal(new Set(numbered).size, numbered.length, `Numeração repetida em: ${title}`);
  }
  const variance = getLesson('Noções de Probabilidade e Estatística', {title:'Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(variance, /n−1/);
  assert.match(variance, /divisor n/);
  const conditional = getLesson('Noções de Probabilidade e Estatística', {title:'Probabilidade condicional e independência de eventos'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(conditional, /P\(A\|B\)/);
});
test('Peso 2 — Informática e Vendas: todos os tópicos recebem guia específico', () => {
  for (const [subject] of publishedSyllabus.slice(7,9)) {
    const topics = publishedSyllabus.find(([name])=>name===subject)[1];
    for (const title of topics) {
      const lesson=getLesson(subject,{title});
      assert.ok(lesson.sections.length>=8,`Poucas seções: ${subject} — ${title}`);
      assert.ok(lesson.sections.some(([heading])=>/^1\./.test(heading)),`Guia específico ausente: ${subject} — ${title}`);
      const numbered=lesson.sections.map(([heading])=>heading.match(/^([0-9]+)[.]/)?.[1]).filter(Boolean);
      assert.equal(new Set(numbered).size,numbered.length,`Numeração repetida: ${subject} — ${title}`);
    }
  }
});

test('Peso 2 — atualizações normativas: LGPD, Gemini Workspace e CET', () => {
  const lgpd = getLesson('Informática e Comportamentos Digitais', {title:'LGPD: fundamentos, princípios, bases legais, direitos dos titulares, dados sensíveis, agentes de tratamento, encarregado, segurança, responsabilidade e sanções'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(lgpd, /Resolução CD\/ANPD nº 15\/2024/);
  assert.match(lgpd, /três dias úteis/);
  assert.match(lgpd, /art\. 14, II, da Resolução CD\/ANPD nº 2\/2022/);
  assert.match(lgpd, /integridade física ou moral dos titulares ou à segurança nacional/);
  assert.match(lgpd, /Lei nº 14\.460\/2022/);
  assert.match(lgpd, /já possuía natureza de autarquia especial/);
  assert.match(lgpd, /Lei nº 15\.352\/2026 atualizou seu enquadramento institucional como agência reguladora/);
  assert.match(lgpd, /incluiu expressamente no rol da Lei nº 13\.848\/2019/);
  assert.doesNotMatch(lgpd, /Lei nº 15\.352\/2026 transformou a ANPD em autarquia/);
  assert.match(lgpd, /indicado pelo controlador e operador/);
  assert.match(lgpd, /legítimo interesse.*art\. 10/i);
  assert.match(lgpd, /não são bases gerais para tratar dados sensíveis/i);
  const lgpdBank = getLesson('Informática e Comportamentos Digitais', {title:'LGPD no setor bancário: cadastro, análise de crédito, prevenção à fraude, compartilhamento de dados, proteção do crédito e decisões automatizadas'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(lgpdBank, /art\. 7º, X/);
  assert.match(lgpdBank, /art\. 11, II, g/);
  const lgpdEthics = getLesson('Ética, Compliance e ESG', {title:'Proteção de dados pessoais e privacidade; noções da LGPD'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(lgpdEthics, /Lei nº 15\.352\/2026/);
  assert.match(lgpdEthics, /art\. 11/);
  assert.match(lgpdEthics, /legítimo interesse.*não são bases gerais/i);
  const ai = getLesson('Informática e Comportamentos Digitais', {title:'Inteligência Artificial: conceitos básicos, aprendizado de máquina, IA generativa, automação, chatbots, PLN, Gemini no Google Workspace'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(ai, /Gemini no Google Workspace/);
  assert.match(ai, /Gmail, Docs, Sheets, Slides, Drive e Chat/);
  const finance = getLesson('Matemática Financeira', {title:'Cálculo financeiro aplicado a crédito e investimentos'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(finance, /Resolução CMN nº 4\.881\/2020/);
  assert.match(finance, /tarifas, tributos, seguros/);
  assert.match(finance, /pessoas naturais \(inclusive empresários individuais\)/);
  assert.match(finance, /microempresas e empresas de pequeno porte/);
  assert.match(finance, /não se aplica a operações de repasse de recursos externos nem a crédito rural/i);
  assert.match(finance, /publicidade que apresente taxas de juros/i);
  assert.match(finance, /inserido em destaque no contrato/i);
});
test('Peso 2 — Matemática Financeira: fórmulas compostas e sistemas de amortização', () => {
  const interest = getLesson('Matemática Financeira', {title:'Juros simples e compostos'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(interest, /J=C·i·n/);
  assert.match(interest, /M=C\(1\+i\)\^n/);
  const rates = getLesson('Matemática Financeira', {title:'Taxas: nominal, efetiva, proporcional, equivalente e real'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(rates, /1\+i_real/);
  const series = getLesson('Matemática Financeira', {title:'Séries de pagamentos (anuidades) e sistemas de amortização'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(series, /SAC/);
  assert.match(series, /Price/);
});

test('Peso 2 — exemplos resolvidos de Matemática Financeira e Estatística', () => {
  const compound = getLesson('Matemática Financeira', {title:'Juros simples e compostos'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(compound, /R\$ 1\.061,21/);
  const real = getLesson('Matemática Financeira', {title:'Taxas: nominal, efetiva, proporcional, equivalente e real'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(real, /5,77%/);
  const amortization = getLesson('Matemática Financeira', {title:'Séries de pagamentos (anuidades) e sistemas de amortização'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(amortization, /R\$ 412, R\$ 408 e R\$ 404/);
  const central = getLesson('Noções de Probabilidade e Estatística', {title:'Medidas de tendência central: média, mediana e moda'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(central, /média é 5, a mediana é 4 e a moda é 4/);
  const variance = getLesson('Noções de Probabilidade e Estatística', {title:'Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(variance, /σ²=.*8\/3/);
  assert.match(variance, /s²=.*4/);
  const bayes = getLesson('Noções de Probabilidade e Estatística', {title:'Probabilidade condicional e independência de eventos'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(bayes, /15,4%/);
});

test('Peso 2 — PLD/FTP, seguros, segurança digital e negociação', () => {
  const pld = getLesson('Conhecimentos Bancários/Securitários', {title:'Prevenção à lavagem de dinheiro e ao financiamento do terrorismo; COAF'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(pld, /Circular BCB nº 3\.978\/2020/);
  assert.match(pld, /Lei nº 13\.810\/2019/);
  assert.match(pld, /não é denúncia nem prova de crime/);
  const pldHeadings = getLesson('Conhecimentos Bancários/Securitários', {title:'Prevenção à lavagem de dinheiro e ao financiamento do terrorismo; COAF'}).sections.map(([heading]) => heading).filter(heading => /^\d+\./.test(heading));
  assert.equal(new Set(pldHeadings).size, pldHeadings.length, 'Numeração de seções PLD/FT duplicada');
  const insurance = getLesson('Conhecimentos Bancários/Securitários', {title:'Noções de seguros: conceitos, princípios, participantes e modalidades (pessoais e empresariais)'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(insurance, /art\. 86 da Lei nº 15\.040\/2024/);
  assert.match(insurance, /no máximo duas vezes/);
  const security = getLesson('Informática e Comportamentos Digitais', {title:'Segurança da informação: senhas, autenticação, vírus, malware, phishing, engenharia social, privacidade e boas práticas corporativas'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(security, /hash permite verificar integridade, mas não prova sozinho autoria/);
  assert.match(security, /preservar evidências/);
  const negotiation = getLesson('Vendas, Negociação e Atendimento', {title:'Negociação: conceitos, etapas, estratégias e técnicas'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(negotiation, /BATNA/);
  assert.match(negotiation, /ZOPA/);
  const profile = getLesson('Vendas, Negociação e Atendimento', {title:'Perfil, necessidades e comportamento do consumidor de produtos financeiros'}).sections.map(x=>x.join(' ')).join(' ');
  assert.match(profile, /integrantes do sistema de distribuição e consultores abrangidos pela norma/);
});

test('flags the older CMN 4966 webinar as a supplement to the 2026 update', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Resolução CMN nº 4.966/2021',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=raPmAwixHCU');
  assert.match(lesson.videoDescription, /Publicado em 2024/i);
  assert.match(lesson.videoDescription, /Resolução CMN nº 5\.346\/2026/i);
});

test('uses verified videos for interest and broader financial-math applications', () => {
  const interest = getLesson('Matemática Financeira', {
    title: 'Juros simples e compostos',
  });
  assert.equal(interest.videoUrl, 'https://www.youtube.com/watch?v=Qs5XLKqRC0Y');
  assert.match(interest.videoDescription, /capitalização simples e composta/i);

  const credit = getLesson('Matemática Financeira', {
    title: 'Cálculo financeiro aplicado a crédito e investimentos',
  });
  assert.equal(credit.videoUrl, 'https://www.youtube.com/watch?v=iXyWWqCMHE4');
  assert.match(credit.videoDescription, /37 questões de Matemática Financeira/i);

  const banking = getLesson('Matemática Financeira', {
    title: 'Matemática financeira aplicada ao mercado financeiro e bancário',
  });
  assert.equal(banking.videoUrl, 'https://www.youtube.com/watch?v=iXyWWqCMHE4');
});

test('flags older Open Finance and PLD videos as conceptual supplements', () => {
  const openFinance = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Open Finance, Pix, meios eletrônicos de pagamento e inovação',
  });
  assert.equal(openFinance.videoUrl, 'https://www.youtube.com/watch?v=XE9Qo9_0P24');
  assert.match(openFinance.videoDescription, /antes da Resolução Conjunta nº 21\/2026/i);
  assert.match(openFinance.videoDescription, /complemente com as mudanças recentes/i);

  const pld = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Prevenção à lavagem de dinheiro e ao financiamento do terrorismo; COAF',
  });
  assert.equal(pld.videoUrl, 'https://www.youtube.com/watch?v=npbIrIY-uKQ');
  assert.match(pld.videoDescription, /material conceitual de 2022/i);
  assert.match(pld.videoDescription, /Circular BCB nº 3\.978\/2020/i);
});

test('dates CMN 5350 credit restrictions after the scheduled exam', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Produtos e serviços bancários: contas, meios de pagamento, crédito, investimentos, cartões e canais de atendimento',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução CMN nº 5\.350\/2026/);
  assert.match(text, /entra em vigor em 1º\/07\/2027/);
  assert.match(text, /na prova de 24\/01\/2027, essa restrição de contratação ainda não estará vigente/i);
});

test('separa as datas de vigência das Resoluções BCB 610 e CMN 5350 para a prova', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Produtos e serviços bancários: contas, meios de pagamento, crédito, investimentos, cartões e canais de atendimento',
  });
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  assert.match(text, /Resolução BCB nº 610\/2026/);
  assert.match(text, /Na data prevista da prova \(24\/01\/2027\), já estará em vigor o dispositivo de coleta de dados/);
  assert.match(text, /reduzir gradualmente o limite do cartão só entra em vigor em 1º\/07\/2027/);
  assert.match(text, /Resolução CMN nº 5\.350\/2026/);
  assert.match(text, /restrição de contratação ainda não estará vigente/);
  assert.match(text, /Resoluções CMN nº 5\.349\/2026 e BCB nº 608\/2026/);
  assert.match(text, /gerenciamento institucional do risco de crédito associado ao endividamento da contraparte/);
});

test('produtos bancários separa contas, crédito, cartões, investimentos e atualizações normativas', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Produtos e serviços bancários: contas, meios de pagamento, crédito, investimentos, cartões e canais de atendimento',
  });
  const headings = lesson.sections.map(([heading]) => heading);
  for (const expected of [
    'Contas e meios de pagamento',
    'Crédito e modalidades',
    'Cartões e crédito rotativo',
    'Investimentos e riscos',
    'Resolução BCB nº 610/2026',
    'Resolução CMN nº 5.350/2026',
    'Resoluções CMN nº 5.349/2026 e BCB nº 608/2026',
  ]) {
    assert.ok(headings.some((heading) => heading.includes(expected)), `seção ausente: ${expected}`);
  }
  assert.ok(lesson.example && lesson.example.length > 80);
});

test('IA aplicada ao setor bancário cobre crédito, fraude, atendimento, vieses e governança', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', {
    title: 'IA no banco: análise de crédito, prevenção à fraude, atendimento, riscos, vieses, explicabilidade, governança, segurança, LGPD e decisões automatizadas',
  });
  const headings = lesson.sections.map(([heading]) => heading);
  const text = [lesson.intro, ...lesson.sections.map(([, body]) => body)].join(' ');
  assert.ok(headings.length >= 8);
  assert.ok(headings.some((heading) => /Análise de crédito e risco/.test(heading)));
  assert.ok(headings.some((heading) => /Prevenção a fraudes/.test(heading)));
  assert.ok(headings.some((heading) => /Explicabilidade e transparência/.test(heading)));
  assert.match(text, /falso positivo/i);
  assert.match(text, /variáveis aparentemente neutras/);
  assert.match(text, /inventário de modelos/);
  assert.match(text, /art\. 20 da LGPD/);
  assert.ok(lesson.example && lesson.example.length > 100);
});

test('deepens M05 Open Finance partnerships under Joint Resolution 21/2026', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Open Finance, Pix, meios eletrônicos de pagamento e inovação',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução Conjunta nº 21\/2026, vigente desde sua publicação em 26\/10\/2026/);
  assert.match(text, /consentimento expresso, específico para cada entidade parceira/);
  assert.match(text, /dentro de seu próprio ambiente/);
  assert.match(text, /dados devem ser eliminados ao término/);
  assert.match(text, /auditor independente registrado na CVM, no mínimo anualmente/);
  assert.match(text, /solicitação e aprovação do consentimento sem redirecionamento automático/);
  assert.match(text, /numero=21&tipo=Resolu/);
});

test('gives a complete, date-qualified summary of CMN 5350 in banking products', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Produtos e serviços bancários: contas, meios de pagamento, crédito, investimentos, cartões e canais de atendimento',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução CMN nº 5\.350\/2026/);
  assert.match(text, /entra em vigor em 1º\/07\/2027/);
  assert.match(text, /cliente pessoa natural ou jurídica com operação vencida há 90 dias ou mais/);
  assert.match(text, /renegociação, portabilidade ou migração de saldos/);
  assert.match(text, /sem desembolso adicional/);
  assert.match(text, /garantias reais suficientes, crédito consignado/);
  assert.match(text, /ativos financeiros integrantes da Carteira 5 \(C5\)/);
  assert.match(text, /plano de recuperação judicial ou extrajudicial homologado/);
  assert.match(text, /conta de pagamento pós-pago/);
  assert.match(text, /SCR, Open Finance/);
  assert.match(text, /telefone ou aplicativo de mensagens/);
  assert.match(text, /Resolução BCB nº 610\/2026/);
  assert.match(text, /Desde 1º\/01\/2027/);
  assert.match(text, /a partir de 1º\/07\/2027/i);
  assert.match(text, /três ou mais faturas vencidas nos últimos seis meses, em meses distintos/);
  assert.match(text, /limite de crédito associado ao instrumento de pagamento pós-pago \(como o cartão de crédito\)/);
  assert.match(text, /seis faturas consecutivas/);
  assert.match(text, /data-base a partir de janeiro de 2027/);
  assert.match(text, /numero=610&tipo=Resolu/);
  assert.match(text, /Resoluções CMN nº 5\.349\/2026 e BCB nº 608\/2026/);
  assert.match(text, /entram em vigor em 1º\/07\/2027/);
  assert.match(text, /Endividamento Total Individual \(ETI\)/);
  assert.match(text, /Comprometimento Financeiro Individual \(CFI\)/);
  assert.match(text, /não são fixados de forma universal/);
  assert.match(text, /numero=5349/);
  assert.match(text, /numero=608/);
});

test('covers Pix credit initiation under BCB Resolution 603/2026 with its future effective date', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Open Finance, Pix, meios eletrônicos de pagamento e inovação',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução BCB nº 603\/2026/);
  assert.match(text, /entra em vigor em 1º\/07\/2027/);
  assert.match(text, /autorização prévia do usuário pagador/);
  assert.match(text, /a autorização produz efeitos 24 horas após a manifestação de vontade/);
  assert.match(text, /pode ser retirada a qualquer tempo, com efeito imediato/);
  assert.match(text, /Pix agendado ou em operações de saque\/troco/);
  assert.match(text, /devolvida, inclusive pelo MED/);
  assert.match(text, /não podem compor o crédito rotativo/);
  assert.match(text, /numero=603&tipo=Resolu/);
  assert.match(text, /somente o participante provedor de conta transacional autorizado pelo BCB/);
  assert.match(text, /cheque especial vinculado à conta de depósitos à vista/);
});

test('explains pension portability information exchange and accumulation-period tax treatment', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Previdência complementar aberta',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Instrução Normativa Conjunta RFB\/Previc\/Susep nº 1\/2025/);
  assert.match(text, /disciplina o intercâmbio das informações necessárias à apuração do prazo de acumulação/);
  assert.match(text, /a Lei nº 14\.803\/2024 deslocou a opção tributária para o momento do benefício ou do primeiro resgate/);
  assert.match(text, /regulamentou o intercâmbio das informações necessárias à apuração do prazo de acumulação nas portabilidades/);
  assert.match(text, /Solução de Consulta Cosit nº 172\/2026/);
});

test('details CMN 5350 restrictions and exceptions in the portability lesson', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', { title: 'Portabilidade' });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /saldo vencido há 90 dias ou mais/);
  assert.match(text, /renegociação, portabilidade ou migração/);
  assert.match(text, /sem desembolso adicional/);
  assert.match(text, /análise deve ser consolidada no SFN/);
  assert.match(text, /conta de pagamento pós-paga/);
  assert.match(text, /garantia real suficiente, crédito consignado/);
  assert.match(text, /Carteira 5 \(C5\)/);
  assert.match(text, /dados mais recentes disponíveis no SCR, no Open Finance/);

  assert.match(text, /vigência começa em 1º\/07\/2027, depois da data prevista da prova \(24\/01\/2027\)/);
  assert.match(text, /numero=5350&tipo=RESOLU/);
});

test('deepens insurance duties, risk aggravation and premium default under Law 15040', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Noções de seguros: conceitos, princípios, participantes e modalidades (pessoais e empresariais)',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /20 dias para cobrar diferença de prêmio/);
  assert.match(text, /aumento do prêmio superar 10%/);
  assert.match(text, /resolver o contrato em 15 dias/);
  assert.match(text, /prova do nexo causal/);
  assert.match(text, /pelo menos 15 dias para purgar a mora/);
  assert.match(text, /30 dias após a suspensão/);
  assert.match(text, /90 dias após a última notificação ao estipulante/);
  assert.match(text, /art\. 86, § 4º/);
  assert.match(text, /art\. 87, §§ 4º e 5º/);
  assert.match(text, /multa de 2%/);
});

test('states the exact app coverage of the Google Workspace video', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', {
    title: 'Google Workspace: Gmail, Drive, Docs, Sheets, Slides, Forms, Calendar, Meet e Chat',
  });
  assert.match(lesson.videoDescription, /Gmail, Drive, Documentos, Planilhas, Apresentações, Forms e Meet/);
  assert.match(lesson.videoDescription, /não substitui o estudo de Calendar e Chat/);
  assert.match(lesson.videoDescription, /menus e recursos podem mudar conforme as atualizações do Workspace/);
});

test('dates current Windows and Ubuntu releases in the basic-IT lesson', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', {
    title: 'Informática básica: hardware, software, sistemas operacionais (Windows e Linux básico, últimas versões), internet, intranet, navegadores, buscadores, e-mail, nuvem, redes, aplicativos de escritório',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Atualização datada de 24\/12\/2026/);
  assert.match(text, /Windows 11 26H2 é a versão corrente de disponibilidade geral para a maioria dos dispositivos existentes/);
  assert.match(text, /26H1 para plataformas específicas/);
  assert.match(text, /não é oferecida como atualização in-place de 24H2 ou 25H2/);
  assert.match(text, /Ubuntu 26\.10 é uma versão intermediária com nove meses de suporte/);
  assert.match(text, /Ubuntu 26\.04 LTS oferece cinco anos de manutenção de segurança padrão/);
  assert.match(text, /Não existe uma única “versão do Linux” aplicável a todas as distribuições/);
});

test('updates M09 customer relationships, consolidated debt and selective marketing offers', () => {
  const service = getLesson('Vendas, Negociação e Atendimento', { title: 'Atendimento ao cliente' });
  const serviceText = service.sections.map(([, body]) => body).join(' ');
  assert.match(serviceText, /Resolução CMN nº 4\.949\/2021/);
  assert.match(serviceText, /tratamento justo e equitativo/);
  assert.match(serviceText, /cancelamento e transferência de relacionamento/);
  assert.match(serviceText, /Resolução BCB nº 601\/2026/);
  assert.match(serviceText, /comprometimento atingir 40%/);
  assert.match(serviceText, /simulador deve ser utilizado antes da contratação de crédito/);
  assert.match(serviceText, /ciência formal do cliente antes da conclusão/);
  assert.match(serviceText, /Documento Descritivo do Crédito \(DDC\)/);
  assert.match(serviceText, /indício de endividamento desproporcional/);
  assert.match(serviceText, /dívidas existentes na própria instituição/);
  assert.match(serviceText, /tenham contratado na instituição ao menos uma das operações abrangidas/);
  assert.match(serviceText, /após 365 dias contados do prazo de adequação de 180 dias/);
  assert.match(serviceText, /consentimento específico para obtenção de dados via SCR e Open Finance/);
  assert.match(serviceText, /ainda não estará vigente na data prevista da prova \(24\/01\/2027\)/);

  const prospecting = getLesson('Vendas, Negociação e Atendimento', { title: 'Prospecção, captação e retenção de clientes' });
  const prospectingText = prospecting.sections.map(([, body]) => body).join(' ');
  assert.match(prospectingText, /Resolução BCB nº 602\/2026/);
  assert.match(prospectingText, /para clientes pessoas naturais, inclusive empresários individuais/);
  assert.match(prospectingText, /31\/03\/2027/);
  assert.match(prospectingText, /autorização prévia, inequívoca e específica por modalidade/);
  assert.match(prospectingText, /renovada ao menos anualmente/);
  assert.match(prospectingText, /três ou mais faturas no período de seis meses/);
  assert.match(prospectingText, /saldo devedor vencido é presumida a partir de 90 dias/);
  assert.match(prospectingText, /revogada a qualquer tempo, com efeito imediato/);
  assert.match(prospectingText, /alertas semestrais sobre essa possibilidade/);
  assert.match(prospectingText, /vedado apresentar opções pré-selecionadas/);
  assert.match(prospectingText, /suitability e capacidade efetiva de pagamento/);
  assert.match(prospectingText, /não impede que o próprio cliente procure espontaneamente um produto/);
});

test('clarifies the scope of the shared descriptive-statistics video', () => {
  const lesson = getLesson('Matemática e Raciocínio Lógico e Quantitativo', {
    title: 'Noções de Estatística: tendência central (moda, mediana, média simples e ponderada) e dispersão (desvio médio, amplitude, variância, desvio padrão)',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=CG_AGULJJz8');
  assert.match(lesson.videoDescription, /média ponderada, desvio médio, amplitude e coeficiente de variação devem ser complementados pela teoria/i);
});

test('uses a current exam-focused video for financial and insurance market regulators', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Regulação e supervisão dos mercados financeiro e securitário',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=-5qC2QigqKk');
  assert.match(lesson.videoDescription, /publicada em 10\/11\/2025/i);
  assert.match(lesson.videoDescription, /CMN, CNSP e CNPC/);
  assert.match(lesson.videoDescription, /Banco Central, CVM, SUSEP e PREVIC/);
});

test('clarifies the scope of statistics videos for dispersion and indicators', () => {
  const dispersion = getLesson('Noções de Probabilidade e Estatística', {
    title: 'Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação',
  });
  assert.equal(dispersion.videoUrl, 'https://www.youtube.com/watch?v=CG_AGULJJz8');
  assert.match(dispersion.videoDescription, /coeficiente de variação e desvio médio são complementados na teoria/i);

  const indicators = getLesson('Noções de Probabilidade e Estatística', {
    title: 'Análise e interpretação de indicadores estatísticos',
  });
  assert.equal(indicators.videoUrl, 'https://www.youtube.com/watch?v=CG_AGULJJz8');
  assert.match(indicators.videoDescription, /indicadores relativos, taxas, proporções e coeficiente de variação/i);
});

test('uses the CVM Educacional video for capital-market structure', () => {
  const currentAffairs = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Mercado financeiro e de capitais: conceitos, produtos, serviços e indicadores',
  });
  assert.equal(currentAffairs.videoUrl, 'https://www.youtube.com/watch?v=3kkDKX6I24w');
  assert.match(currentAffairs.videoDescription, /CVM Educacional/i);

  const banking = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Mercado financeiro e de capitais: conceitos básicos e principais instrumentos',
  });
  assert.equal(banking.videoUrl, 'https://www.youtube.com/watch?v=3kkDKX6I24w');
});

test('uses targeted videos for customer profiling and BATNA/ZOPA negotiation', () => {
  const profile = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Perfil, necessidades e comportamento do consumidor de produtos financeiros',
  });
  assert.equal(profile.videoUrl, 'https://www.youtube.com/watch?v=TaksB-e565Q');
  assert.match(profile.videoDescription, /características, preferências e necessidades do cliente/i);

  const negotiation = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Negociação: conceitos, etapas, estratégias e técnicas',
  });
  assert.equal(negotiation.videoUrl, 'https://www.youtube.com/watch?v=SicPh_SbRa4');
  assert.match(negotiation.videoDescription, /BATNA e ZOPA/i);
});

test('uses a topic-specific lesson for the distinction between ethics and morality', () => {
  const lesson = getLesson('Ética, Compliance e ESG', {
    title: 'Ética e moral: conceitos, princípios e aplicação no ambiente organizacional',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=rS05UWJw_6c');
  assert.match(lesson.videoLabel, /diferença entre ética e moral/i);
  assert.match(lesson.videoDescription, /origem dos termos ethos e mores/i);
});

test('uses a verified Estratégia lesson for public-service ethics', () => {
  const lesson = getLesson('Ética, Compliance e ESG', {
    title: 'Ética no serviço público e nas instituições financeiras',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=lfwsj-o8j5s');
  assert.match(lesson.videoDescription, /princípios, deveres e conduta profissional/i);
});

test('uses verified Sebrae videos for interpersonal communication and post-sale', () => {
  const relationship = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Comunicação interpessoal, relacionamento e técnicas de atendimento presencial e digital',
  });
  assert.equal(relationship.videoUrl, 'https://www.youtube.com/watch?v=BRV3IcQlkXY');
  assert.match(relationship.videoDescription, /relações interpessoais no ambiente profissional/i);

  const postSale = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Técnicas de vendas e pós-venda',
  });
  assert.equal(postSale.videoUrl, 'https://www.youtube.com/watch?v=Y0X7zPq3eKk');
  assert.match(postSale.videoDescription, /sete passos e técnicas para conduzir vendas/i);
  assert.match(postSale.videoDescription, /etapas de acompanhamento e pós-venda são aprofundadas na teoria/i);
});

test('uses a dedicated Sebrae video for client prospecting', () => {
  const lesson = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Prospecção, fidelização e retenção de clientes',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=5dksF6_IPE8');
  assert.match(lesson.videoDescription, /prospecção ativa/i);
  assert.match(lesson.videoDescription, /O foco é a captação; fidelização e retenção são aprofundadas na teoria/i);
});

test('uses the Febraban Tech 2026 video for current financial trends', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Atualidades e tendências do mercado financeiro brasileiro',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=RBLuoS2sJ_c');
  assert.match(lesson.videoDescription, /Febraban Tech 2026/i);
});

test('uses distinct videos for ESG foundations and corporate sustainability', () => {
  const esg = getLesson('Ética, Compliance e ESG', {
    title: 'ESG: conceitos, fundamentos e aplicação nas organizações',
  });
  const sustainability = getLesson('Ética, Compliance e ESG', {
    title: 'Sustentabilidade e responsabilidade socioambiental corporativa',
  });
  assert.equal(esg.videoUrl, 'https://www.youtube.com/watch?v=FfSrmw7qV9s');
  assert.equal(sustainability.videoUrl, 'https://www.youtube.com/watch?v=Nrg56zAa3JU');
  assert.notEqual(esg.videoUrl, sustainability.videoUrl);
  assert.match(sustainability.videoDescription, /mensuração de impactos/i);
});

test('uses a verified official BCB video for credit portability', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', { title: 'Portabilidade' });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=2Rob35liw2I');
  assert.match(lesson.videoLabel, /Banco Central/);
  assert.match(lesson.videoDescription, /transferir empréstimos e financiamentos para outra instituição/i);
  assert.match(lesson.videoDescription, /compare o CET e o prazo remanescente/i);
});

test('uses an official SUSEP lesson for insurance contracting basics', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Noções de seguros: conceitos, princípios, participantes e modalidades (pessoais e empresariais)',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=re4teFel5lM');
  assert.match(lesson.videoLabel, /SUSEP/);
  assert.match(lesson.videoDescription, /cuidados que o consumidor deve observar antes de contratar um seguro/i);
  assert.match(lesson.videoDescription, /Lei nº 15\.040\/2024/);
});

test('uses a dedicated CRM lesson video', () => {
  const lesson = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Gestão do relacionamento com clientes (CRM)',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=_txKUpOuBqw');
  assert.match(lesson.videoDescription, /conceito de CRM/i);
});

test('uses an ANBIMA video for suitability of banking products', () => {
  const lesson = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Produtos e serviços bancários: características, benefícios e adequação ao perfil',
  });
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=KqpRcof4WBk');
  assert.match(lesson.videoDescription, /suitability/i);
});

test('tracks the phased effective dates of CMN Resolution 5.346/2026', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Resolução CMN nº 4.966/2021',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução CMN nº 5\.346, de 19\/11\/2026/);
  assert.match(text, /DOU extra de 24\/11\/2026/);
  assert.match(text, /demais dispositivos da Res\. 5\.346 vigoram em 1º\/01\/2027/);
  assert.match(text, /até 31\/12\/2027/);
  assert.match(text, /até 30\/06\/2027/);
  assert.match(text, /submetê-lo à auditoria interna/);
  assert.match(text, /aprovação do conselho de administração/);
  assert.match(text, /1º\/01\/2028/);
  assert.match(text, /regra geral da Res\. 4\.966 entrou em vigor em 1º\/01\/2025/);
  assert.match(text, /taxa efetiva originalmente contratada gerar inconsistência/);
  assert.match(text, /taxas praticadas no mercado para operações com características semelhantes/);
  assert.match(text, /ativos e passivos financeiros não derivativos classificados a valor justo no resultado/);
  assert.match(text, /novo art\. 6º-A/);
  assert.match(text, /perdas excluídas do lucro líquido/);
  assert.match(text, /numero=5346/);
  assert.match(text, /Resolução BCB nº 618\/2026/);
  assert.match(text, /DOU de 14\/12\/2026/);
  assert.match(text, /altera a Resolução BCB nº 352\/2023 e a Resolução BCB nº 15\/2020/);
  assert.match(text, /arts\. 95-A e 108 da Resolução BCB nº 352 vigoram desde a publicação/);
  assert.match(text, /demais dispositivos entram em vigor em 1º\/01\/2027/);
  assert.match(text, /numero=618/);
});

test('uses a verified comprehensive LGPD video in both relevant subjects', () => {
  const ethics = getLesson('Ética, Compliance e ESG', {
    title: 'Proteção de dados pessoais e privacidade; noções da LGPD',
  });
  const digital = getLesson('Informática e Comportamentos Digitais', {
    title: 'LGPD: fundamentos, princípios, bases legais, direitos dos titulares, dados sensíveis, agentes de tratamento, encarregado, segurança, responsabilidade e sanções',
  });
  assert.equal(ethics.videoUrl, 'https://www.youtube.com/watch?v=y0RaBfcvOrQ');
  assert.equal(digital.videoUrl, 'https://www.youtube.com/watch?v=y0RaBfcvOrQ');
  assert.match(digital.videoDescription, /direitos dos titulares/i);
});

test('covers ANPD incident criteria, deadlines, small-agent extension and records', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', {
    title: 'LGPD: fundamentos, princípios, bases legais, direitos dos titulares, dados sensíveis, agentes de tratamento, encarregado, segurança, responsabilidade e sanções',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /dados financeiros/);
  assert.match(text, /três dias úteis/);
  assert.match(text, /vinte dias úteis após a comunicação inicial/);
  assert.match(text, /contados em dobro/);
  assert.match(text, /pelo menos cinco anos/);
  assert.match(text, /Lei nº 15\.352\/2026/);
  assert.match(text, /comunicado-de-incidente-de-seguranca-cis/);
  assert.match(text, /l13709compilado\.htm/);
});

test('covers CVM suitability factors and the five-year profile update limit', () => {
  const lesson = getLesson('Vendas, Negociação e Atendimento', {
    title: 'Perfil, necessidades e comportamento do consumidor',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /custos diretos e indiretos/);
  assert.match(text, /intervalo máximo de cinco anos/);
  assert.match(text, /declaração expressa de ciência/);
  assert.match(text, /resol030consolid\.pdf/);
});

test('distinguishes the 22-principle institutional summary from the 27-principle full Banestes guide', () => {
  const lesson = getLesson('Ética, Compliance e ESG', {
    title: 'Guia de Conduta Ética do Banestes',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /página institucional atual enumera 22 princípios/);
  assert.match(text, /íntegra do Guia em PDF e a Carta Anual de Governança de 2025 apresentam 27 princípios/);
  assert.match(text, /integridade, equidade, confiança, excelência e sustentabilidade/);
  assert.match(text, /Títulos II e III/);
  assert.ok(lesson.sourceUrl.includes('ri.banestes.com.br/docs/banestes-2020'));
});

test('updates PGBL/VGBL portability and tax-regime timing under Law 14.803/2024', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Previdência complementar aberta',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /declaração completa/);
  assert.match(text, /contribuição ao regime oficial/);
  assert.match(text, /PGBL para PGBL/);
  assert.match(text, /VGBL para VGBL/);
  assert.match(text, /não é permitida portabilidade entre PGBL e VGBL/);
  assert.match(text, /FAQ da SUSEP PGBL\/VGBL, modificada em 22\/09\/2022/);
  assert.match(text, /ainda afirma que os planos devem estar sujeitos ao mesmo regime tributário/);
  assert.match(text, /Esse trecho é anterior à Lei nº 14\.803\/2024 e à IN Conjunta nº 1\/2025/);
  assert.match(text, /Não reproduza a FAQ antiga como se fosse uma atualização normativa posterior/);
  assert.match(text, /prazo de acumulação devem ser transferidas/);
  assert.match(text, /Instrução Normativa Conjunta RFB\/Previc\/Susep nº 1\/2025/);
  assert.match(text, /alterada pela nº 2\/2025/);
  assert.match(text, /Solução de Consulta Cosit nº 172\/2026/);
  assert.match(text, /permanece válido após a Lei nº 14\.803\/2024/);
  assert.match(text, /data da portabilidade ou migração é o termo inicial/);
  assert.match(text, /Lei nº 14\.803\/2024/);
  assert.match(text, /35% até 2 anos; 30% acima de 2 até 4; 25% acima de 4 até 6; 20% acima de 6 até 8; 15% acima de 8 até 10; 10% acima de 10 anos/);
  assert.match(text, /Em 2026, a tabela mensal básica/);
  assert.match(text, /Lei nº 15\.270\/2025/);
  assert.match(text, /rendimentos tributáveis de até R\$ 5\.000/);
  assert.match(text, /rendimentos tributáveis de até R\$ 60\.000/);
  assert.match(text, /R\$ 88\.200/);
  assert.match(text, /múltiplas fontes de renda podem gerar imposto complementar/);
  assert.equal(lesson.videoUrl, 'https://www.youtube.com/watch?v=N5GRatfWrcA');
  assert.ok(lesson.sourceUrl.includes('gov.br/susep'));
});

test('covers the three expected-credit-loss stages and their key triggers', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Resolução CMN nº 4.966/2021',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Estágio 1:/);
  assert.match(text, /Estágio 2:/);
  assert.match(text, /Estágio 3:/);
  assert.match(text, /atraso superior a 30 dias/i);
  assert.match(text, /até 60 dias/);
  assert.match(text, /atraso superior a 90 dias/i);
  assert.match(text, /sem recorrer a garantias ou colaterais/);
  assert.match(text, /prazo inferior se houver evidência/);
  assert.match(text, /falência ou recuperação judicial\/extrajudicial/);
  assert.match(text, /próximos 12 meses/);
  assert.match(text, /todo o prazo esperado do instrumento/);
  assert.match(text, /não significa provisão automática de 100%/);
  assert.match(text, /art\. 49, § 2º, II/);
  assert.match(text, /provisão de 100%/);
  assert.match(text, /amortização significativa ou melhora comprovada/);
  assert.match(text, /recebimento efetivo/);
  assert.match(text, /5% do patrimônio líquido/);
});


test('covers textuality, cohesion and coherence in the integrated Portuguese lesson', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Compreensão e interpretação de textos' });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(lesson.title, /textualidade/i);
  for (const term of ['coesão', 'coerência', 'intencionalidade', 'aceitabilidade', 'situacionalidade', 'informatividade', 'intertextualidade']) {
    assert.ok(text.toLowerCase().includes(term), `missing textuality factor: ${term}`);
  }
  assert.match(text, /anáfora/i);
  assert.match(text, /catáfora/i);
  assert.match(text, /não significa concordar com o conteúdo/i);
  assert.match(lesson.example, /coesão referencial/i);
});

test('distinguishes the three thematic progression patterns with exam-oriented criteria', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Progressão temática' });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.equal(lesson.title, 'Progressão temática');
  assert.match(text, /tema e rema/i);
  assert.match(text, /progressão linear/i);
  assert.match(text, /tema constante/i);
  assert.match(text, /temas derivados/i);
  assert.match(text, /rema anterior se torne o tema seguinte/i);
  assert.match(lesson.example, /progressão linear/i);
});


test('Guia de Conduta Ética do Banestes aprofunda presentes, Conselho e deveres setoriais', () => {
  const lesson = getLesson('Ética, Compliance e ESG', {
    title: 'Guia de Conduta Ética do Banestes (o edital indica um PDF no site do banco)',
  });
  const sections = lesson.sections.map(([heading]) => heading);
  const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
  for (const heading of [
    '8. Presentes, benefícios e hospitalidades',
    '9. Conselho de Conduta Ética: composição e deliberação',
    '10. Conselho: canais, proteção e atribuições',
    '11. Títulos II e III: conduta setorial e dever fiduciário',
  ]) assert.ok(sections.includes(heading), `Seção ausente: ${heading}`);
  for (const expected of [
    /R\$ 100,00 no total por ano civil/,
    /mesma pessoa física ou jurídica/,
    /informado por escrito e entregue mediante recibo/,
    /três titulares e três suplentes indicados pela Diretoria/,
    /três titulares e três suplentes eleitos pelos empregados/,
    /mandato de dois anos/,
    /coordenador.*mandato de um ano/,
    /maioria da totalidade dos membros/,
    /voto de qualidade/,
    /relato anônimo/,
    /treinamentos anuais/,
    /proteção contra retaliação/,
    /informação clara sobre riscos e consequências/,
    /recusa de operações ilícitas/,
    /boa-fé, transparência, diligência e lealdade/,
    /custódia em entidade autorizada/,
    /até dez dias úteis da ocorrência ou identificação/,
  ]) assert.match(text, expected);
  assert.ok(lesson.sourceUrl.includes('ri.banestes.com.br/docs/banestes-2020'));
  assert.ok(lesson.videoUrl);
});


test('M07 — Probabilidade e Estatística: exemplos resolvidos nos pontos de maior abstração', () => {
  const cases = [
    {
      title: 'Conceitos básicos de estatística e análise de dados',
      expected: /estoque nessa data, não o total de contratos celebrados/,
    },
    {
      title: 'População, amostra e técnicas de amostragem',
      expected: /amostragem por conglomerados/,
    },
    {
      title: 'Organização, representação e interpretação de dados em tabelas e gráficos',
      expected: /45% da amostra/,
    },
    {
      title: 'Medidas de tendência central: média, mediana e moda',
      expected: /média ponderada é .*8,2/,
    },
    {
      title: 'Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação',
      expected: /CVs são 20% e 15%/,
    },
    {
      title: 'Probabilidade: conceitos fundamentais, eventos, espaço amostral e cálculo',
      expected: /P\(soma 7\)=6\/36=1\/6/,
    },
    {
      title: 'Distribuições de frequência e distribuição normal',
      expected: /P\(X≤130\)≈0,9772/,
    },
    {
      title: 'Análise e interpretação de indicadores estatísticos',
      expected: /a relativa é 20\/80=25%/,
    },
    {
      title: 'Aplicações em contextos financeiros, econômicos e organizacionais',
      expected: /perda esperada é 0,02×0,40×100\.000=R\$ 800/,
    },
  ];
  for (const { title, expected } of cases) {
    const lesson = getLesson('Noções de Probabilidade e Estatística', { title });
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Exemplo aplicado ausente em: ${title}`);
  }

  const dispersion = getLesson('Noções de Probabilidade e Estatística', {
    title: 'Medidas de dispersão: amplitude, variância, desvio padrão e coeficiente de variação',
  });
  assert.match(dispersion.sections.map(([, body]) => body).join(' '), /CV=s\/x̄×100%/);
});

test('Matemática/Raciocínio: relações, orientação e dedução têm exemplos completos', () => {
  const cases = [
    {
      title: 'Estrutura lógica de relações arbitrárias (pessoas, lugares, objetos ou eventos fictícios); deduzir novas informações e avaliar as condições',
      expected: /Bruno está em 1, Caio em 2 e Ana em 3/,
    },
    {
      title: 'Lógica das situações: raciocínio verbal, matemático e sequencial; orientação espacial e temporal; formação de conceitos; discriminação de elementos',
      expected: /22h45 \+ 1h50 = 00h35 do dia seguinte/,
    },
    {
      title: 'Processo lógico que, de um conjunto de hipóteses, conduz a conclusões válidas',
      expected: /a coluna P→Q fica V, F, V, V/,
    },
  ];
  for (const { title, expected } of cases) {
    const lesson = getLesson('Matemática/Raciocínio Lógico e Quantitativo', { title });
    const text = `${lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ')} ${lesson.example || ''}`;
    assert.match(text, expected, `Exemplo resolvido ausente em: ${title}`);
  }
});


test('Auditoria cruzada: os 110 tópicos não reutilizam aulas idênticas dentro da mesma disciplina', () => {
  const fingerprints = new Map();
  for (const [subject, topics] of publishedSyllabus) {
    for (const title of topics) {
      const lesson = getLesson(subject, { title });
      const fingerprint = JSON.stringify({
        intro: lesson.intro,
        sections: lesson.sections,
        example: lesson.example,
        videoUrl: lesson.videoUrl,
      });
      const previous = fingerprints.get(`${subject}::${fingerprint}`);
      assert.equal(
        previous,
        undefined,
        `Aula idêntica reutilizada em ${subject}: “${previous}” e “${title}”. Verificar colisão de regex/fallback.`,
      );
      fingerprints.set(`${subject}::${fingerprint}`, title);
    }
  }
  assert.equal(fingerprints.size, 110);
});


test('Atualidades do Mercado Financeiro — os nove tópicos têm aula específica, exemplo e videoaula direta', () => {
  const cases = [
    {
      title: 'Sistema Financeiro Nacional: estrutura, órgãos normativos, supervisores e operadores',
      expected: /CMN|Banco Central|CVM|CNSP|Susep|Previc/,
    },
    {
      title: 'Política monetária, Copom, Selic, inflação e taxas de juros, com seus impactos na economia',
      expected: /meta Selic|juros reais|canais de transmissão/i,
    },
    {
      title: 'Mercado financeiro e de capitais: conceitos, produtos, serviços e indicadores',
      expected: /mercado primário|mercado secundário|debêntures/i,
    },
    {
      title: 'Open Finance, Pix, moedas digitais, inovação e transformação digital',
      expected: /MED 2\.0|Resolução Conjunta nº 21\/2026|consentimento/i,
    },
    {
      title: 'Fintechs, bancos digitais, instituições de pagamento e tendências do setor bancário',
      expected: /instituição de pagamento|fintech|banco digital/i,
    },
    {
      title: 'Educação financeira, inclusão financeira e proteção do consumidor financeiro',
      expected: /inclusão financeira|superendividamento|CET/i,
    },
    {
      title: 'Finanças sustentáveis e ESG no mercado financeiro',
      expected: /greenwashing|materialidade|riscos físicos/i,
    },
    {
      title: 'Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro',
      expected: /5,5% para 2026|1,7% em 2026|projeções condicionais/i,
    },
    {
      title: 'Atualidades e tendências do mercado financeiro brasileiro',
      expected: /tokenização|ativos digitais|inteligência artificial/i,
    },
  ];

  assert.equal(cases.length, 9);
  for (const { title, expected } of cases) {
    const lesson = getLesson('Atualidades do Mercado Financeiro', { title });
    assert.ok(lesson, `Aula ausente: ${title}`);
    assert.ok(lesson.sections.length >= 6, `Aprofundamento insuficiente: ${title}`);
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Cobertura específica ausente: ${title}`);
    assert.ok(lesson.example && lesson.example.length >= 60, `Exemplo aplicado ausente: ${title}`);
    assert.match(
      lesson.videoUrl || '',
      /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/,
      `Videoaula não é link direto: ${title}`,
    );
    assert.doesNotMatch(lesson.videoLabel || '', /busca direcionada/i);
  }
});

test('Atualidades do Mercado Financeiro — dados macroeconômicos recentes distinguem BCB e Focus', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Cenários econômico e geopolítico (nacional e internacional) e reflexos no sistema financeiro',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /IPCA de 5,5% para 2026, 5,1% para 2027 e 3,6% no segundo trimestre de 2028/);
  assert.match(text, /expectativas Focus para o IPCA estavam em 5,2% para 2026 e 5,3% para 2027/);
  assert.match(text, /PIB para 1,7% em 2026 e 0,7% em 2027/);
  assert.match(text, /projeções condicionais do cenário de referência do BCB, expectativas de mercado e resultados observados/);
});

test('Atualidades do Mercado Financeiro — Open Finance separa consentimento, Pix e MED', () => {
  const lesson = getLesson('Atualidades do Mercado Financeiro', {
    title: 'Open Finance, Pix, moedas digitais, inovação e transformação digital',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Open Finance organiza compartilhamento autorizado.*Pix é arranjo de pagamentos instantâneos/s);
  assert.match(text, /pedido de devolução deve ser registrado.*80 dias/s);
  assert.match(text, /analisam as notificações em até 7 dias/);
  assert.match(text, /prazo de até 11 dias/);
  assert.match(text, /Resolução Conjunta nº 21\/2026/);
  assert.match(text, /fluxos de aprovação desacoplados/);
});


test('Informática e Comportamentos Digitais — os sete tópicos têm exemplo e videoaula direta', () => {
  const cases = [
    {
      title: 'LGPD: fundamentos, princípios, bases legais, direitos dos titulares, dados sensíveis, agentes de tratamento, encarregado, segurança, responsabilidade e sanções',
      expected: /bases legais|dados sensíveis|Resolução CD\/ANPD nº 15\/2024/i,
    },
    {
      title: 'LGPD no setor bancário: cadastro, análise de crédito, prevenção à fraude, compartilhamento de dados, proteção do crédito e decisões automatizadas',
      expected: /proteção do crédito|art\. 11, II, g|decisão automatizada/i,
    },
    {
      title: 'Informática básica: hardware, software, sistemas operacionais (Windows e Linux básico, últimas versões), internet, intranet, navegadores, buscadores, e-mail, nuvem, redes, aplicativos de escritório',
      expected: /Windows 11 26H2|DNS|SMTP/i,
    },
    {
      title: 'Segurança da informação: senhas, autenticação, vírus, malware, phishing, engenharia social, privacidade e boas práticas corporativas',
      expected: /tríade CIA|phishing|MFA/i,
    },
    {
      title: 'Google Workspace: Gmail, Drive, Docs, Sheets, Slides, Forms, Calendar, Meet e Chat',
      expected: /Gmail|Drive|Sheets|Calendar|Meet/i,
    },
    {
      title: 'Inteligência Artificial: conceitos básicos, aprendizado de máquina, IA generativa, automação, chatbots, PLN, Gemini no Google Workspace',
      expected: /supervisionado|PLN|Gemini|alucinação/i,
    },
    {
      title: 'IA no banco: análise de crédito, prevenção à fraude, atendimento, riscos, vieses, explicabilidade, governança, segurança, LGPD e decisões automatizadas',
      expected: /falso positivo|explicabilidade|art\. 20/i,
    },
  ];

  assert.equal(cases.length, 7);
  for (const { title, expected } of cases) {
    const lesson = getLesson('Informática e Comportamentos Digitais', { title });
    assert.ok(lesson, `Aula ausente: ${title}`);
    assert.ok(lesson.sections.length >= 8, `Aprofundamento insuficiente: ${title}`);
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Cobertura específica ausente: ${title}`);
    assert.ok(lesson.example && lesson.example.length >= 50, `Exemplo aplicado ausente: ${title}`);
    assert.match(
      lesson.videoUrl || '',
      /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/,
      `Videoaula não é link direto: ${title}`,
    );
  }
});


test('Conhecimentos Bancários/Securitários — os 18 tópicos têm exemplo e videoaula direta', () => {
  const topics = publishedSyllabus.find(([subject]) => subject === 'Conhecimentos Bancários/Securitários')[1];
  assert.equal(topics.length, 18);
  for (const title of topics) {
    const lesson = getLesson('Conhecimentos Bancários/Securitários', { title });
    assert.ok(lesson, `Aula ausente: ${title}`);
    assert.ok(lesson.sections.length >= 8, `Aprofundamento insuficiente: ${title}`);
    assert.ok(lesson.example && lesson.example.length >= 50, `Exemplo aplicado ausente: ${title}`);
    assert.match(
      lesson.videoUrl || '',
      /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/,
      `Videoaula não é link direto: ${title}`,
    );
    assert.ok(lesson.videoLabel && !/busca direcionada/i.test(lesson.videoLabel), `Identificação da videoaula ausente: ${title}`);
  }
});


test('Vendas, Negociação e Atendimento — os 13 tópicos têm exemplo e videoaula direta', () => {
  const topics = publishedSyllabus.find(([subject]) => subject === 'Vendas, Negociação e Atendimento')[1];
  assert.equal(topics.length, 13);
  for (const title of topics) {
    const lesson = getLesson('Vendas, Negociação e Atendimento', { title });
    assert.ok(lesson, `Aula ausente: ${title}`);
    assert.ok(lesson.sections.length >= 8, `Aprofundamento insuficiente: ${title}`);
    assert.ok(lesson.example && lesson.example.length >= 50, `Exemplo aplicado ausente: ${title}`);
    assert.match(
      lesson.videoUrl || '',
      /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/,
      `Videoaula não é link direto: ${title}`,
    );
    assert.ok(lesson.videoLabel && !/busca direcionada/i.test(lesson.videoLabel), `Identificação da videoaula ausente: ${title}`);
  }
});


test('Os 51 tópicos restantes têm exemplos e videoaulas diretas', () => {
  const auditedSubjects = [
    'Língua Portuguesa',
    'Matemática/Raciocínio Lógico e Quantitativo',
    'Matemática Financeira',
    'Noções de Probabilidade e Estatística',
  ];
  const entries = publishedSyllabus.filter(([subject]) => auditedSubjects.includes(subject));
  assert.equal(entries.reduce((total, [, topics]) => total + topics.length, 0), 51);

  for (const [subject, topics] of entries) {
    for (const title of topics) {
      const lesson = getLesson(subject, { title });
      assert.ok(lesson, `Aula ausente: ${subject} — ${title}`);
      assert.ok(lesson.sections.length >= 6, `Aprofundamento insuficiente: ${subject} — ${title}`);
      assert.ok(lesson.example && lesson.example.length >= 50, `Exemplo aplicado ausente: ${subject} — ${title}`);
      assert.match(
        lesson.videoUrl || '',
        /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/,
        `Videoaula não é link direto: ${subject} — ${title}`,
      );
      assert.ok(
        lesson.videoLabel && !/busca direcionada/i.test(lesson.videoLabel),
        `Identificação da videoaula ausente: ${subject} — ${title}`,
      );
    }
  }
});
