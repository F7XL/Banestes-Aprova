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
    assert.ok(lesson.example && lesson.example.length >= 80, `Exemplo aplicado ausente: ${subject}`);
    assert.ok(lesson.videoUrl, `Videoaula complementar ausente: ${subject}`);
  }
});

test('O aprofundamento preserva o título do tópico e não substitui as seções originais', () => {
  for (const [subject, title] of cases) {
    const lesson = getLesson(subject, { title });
    assert.equal(lesson.title, title);
    assert.ok(lesson.sections.some(([heading]) => /fundamentos|conceito|leitura|arquitetura|identifique/i.test(heading)));
  }
});
