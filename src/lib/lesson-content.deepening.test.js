import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from './lesson-content.js';

const cases = [
  ['Língua Portuguesa', 'Interpretação textual, inferência e reescrita', /inferência|coesão|pontuação/i],
  ['Atualidades do Mercado Financeiro', 'Indicadores econômicos, política monetária e inovação financeira', /Copom|Open Finance|indicadores macroeconômicos/i],
  ['Ética, Compliance e ESG', 'Ética, integridade, governança e sustentabilidade', /conflitos de interesses|programa de integridade|greenwashing/i],
  ['Conhecimentos Bancários e Securitários', 'Produtos bancários, crédito, seguros e regulação', /intermediação|CET|Susep/i],
  ['Matemática Financeira', 'Juros, descontos, amortização e fluxos financeiros', /data focal|taxas equivalentes|Tabela Price/i],
  ['Probabilidade e Estatística', 'Estatística descritiva, probabilidade e análise de dados', /variância amostral|probabilidade condicional|distribuição normal/i],
  ['Informática e Comportamentos Digitais', 'Sistemas, redes, segurança, LGPD e inteligência artificial', /DNS|phishing|alucinar/i],
  ['Vendas, Negociação e Atendimento', 'Atendimento, venda consultiva, negociação e CRM', /jornada|venda casada|resolução no primeiro contato/i],
];

test('M01 e M03–M09: os guias recebem aprofundamento transversal específico da disciplina', () => {
  for (const [subject, title, expected] of cases) {
    const lesson = getLesson(subject, { title });
    assert.ok(lesson, `Aula ausente: ${subject}`);
    assert.ok(lesson.sections.length >= 6, `Seções insuficientes: ${subject}`);
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Aprofundamento específico ausente: ${subject}`);
    assert.ok(lesson.example, `Exemplo aplicado ausente: ${subject}`);
    assert.ok(lesson.videoUrl, `Videoaula complementar ausente: ${subject}`);
  }
});


const syllabusCoverage = [
  ['Língua Portuguesa', [
    'Interpretação textual e inferência', 'Tipologia textual e gêneros', 'Coesão e coerência', 'Semântica e sentido contextual', 'Morfossintaxe e classes gramaticais', 'Sintaxe do período simples e composto', 'Concordância verbal e nominal', 'Regência verbal e nominal', 'Crase', 'Pontuação', 'Reescrita e equivalência de estruturas',
  ]],
  ['Atualidades do Mercado Financeiro', [
    'Sistema Financeiro Nacional e instituições', 'Política monetária, Copom e Selic', 'Inflação, PIB, câmbio e indicadores', 'Mercado financeiro e mercado de capitais', 'Open Finance', 'Pix e meios de pagamento', 'Instituições de pagamento e fintechs', 'Educação e inclusão financeira', 'ESG e finanças sustentáveis', 'Cenário econômico e geopolítico', 'Inteligência artificial e inovação financeira',
  ]],
  ['Ética, Compliance e ESG', [
    'Ética e moral', 'Ética no ambiente financeiro', 'Conflitos de interesses', 'Governança corporativa', 'Compliance, controles internos e gestão de riscos', 'Anticorrupção, fraudes e integridade', 'Prevenção à lavagem de dinheiro', 'LGPD e proteção de dados', 'ESG e sustentabilidade', 'Agenda 2030 e ODS', 'Guia de Conduta Ética do Banestes',
  ]],
  ['Conhecimentos Bancários e Securitários', [
    'Sistema Financeiro Nacional', 'Instituições financeiras e instituições de pagamento', 'Produtos e serviços bancários', 'Captação, intermediação e aplicação de recursos', 'Mercado financeiro e de capitais', 'Política monetária, Copom e Selic', 'Open Finance e Pix', 'PLD, FT e Coaf', 'Educação financeira e proteção do consumidor', 'Seguros: conceitos e operações', 'Previdência complementar aberta', 'Capitalização', 'Bancassurance', 'Consórcio', 'Regulação, supervisão e suitability', 'Portabilidade', 'Resolução CMN 4.966/2021',
  ]],
  ['Matemática Financeira', [
    'Juros simples', 'Juros compostos', 'Taxas nominais, efetivas e equivalentes', 'Desconto comercial e racional', 'Valor presente e valor futuro', 'Sistemas de amortização SAC e Price', 'Fluxos de caixa e séries de pagamentos', 'Capitalização e taxa real',
  ]],
  ['Probabilidade e Estatística', [
    'Estatística descritiva', 'População e amostra', 'Proporções e distribuições', 'Média simples e ponderada', 'Mediana e moda', 'Variância e desvio padrão', 'Probabilidade simples e condicional', 'Distribuição normal', 'Variação percentual e coeficiente de variação',
  ]],
  ['Informática e Comportamentos Digitais', [
    'LGPD e proteção de dados', 'Decisões automatizadas', 'Informática básica e hardware', 'Windows e Linux', 'Navegadores e ferramentas de internet', 'Redes, e-mail e computação em nuvem', 'Google Workspace', 'Phishing e segurança da informação', 'Inteligência artificial generativa e alucinações', 'IA no setor bancário', 'Vieses algorítmicos e governança',
  ]],
  ['Vendas, Negociação e Atendimento', [
    'Atendimento e satisfação do cliente', 'Comunicação e escuta ativa', 'Perfil e necessidades do consumidor', 'Vendas e pós-venda', 'Prospecção e fidelização', 'Negociação', 'CRM e gestão do relacionamento', 'Marketing de relacionamento', 'Produtos e serviços bancários', 'Ética e transparência', 'Conflitos e reclamações', 'Canais digitais', 'Educação financeira',
  ]],
];

test('Cobertura da ementa: cada tópico das oito disciplinas restantes possui aula completa', () => {
  for (const [subject, topics] of syllabusCoverage) {
    for (const title of topics) {
      const lesson = getLesson(subject, { title });
      assert.ok(lesson?.intro, `Introdução ausente: ${subject} — ${title}`);
      assert.ok(Array.isArray(lesson.sections) && lesson.sections.length >= 6, `Desenvolvimento insuficiente: ${subject} — ${title}`);
      assert.ok(lesson.example, `Exemplo ausente: ${subject} — ${title}`);
      assert.ok(lesson.videoUrl, `Videoaula ausente: ${subject} — ${title}`);
    }
  }
});
