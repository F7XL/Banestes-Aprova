import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from './lesson-content.js';

const cases = [
  ['Raciocínio Lógico', 'Estrutura lógica de relações arbitrárias', /entidades|atributos|dedução/i],
  ['Língua Portuguesa', 'Interpretação textual, inferência e reescrita', /inferência|coesão|pontuação/i],
  ['Atualidades do Mercado Financeiro', 'Indicadores econômicos, política monetária e inovação financeira', /Copom|Open Finance|indicadores macroeconômicos/i],
  ['Ética, Compliance e ESG', 'Ética, integridade, governança e sustentabilidade', /conflitos de interesses|programa de integridade|greenwashing/i],
  ['Conhecimentos Bancários e Securitários', 'Produtos bancários, crédito, seguros e regulação', /intermediação|CET|Susep/i],
  ['Matemática Financeira', 'Juros, descontos, amortização e fluxos financeiros', /data focal|taxas equivalentes|Tabela Price/i],
  ['Probabilidade e Estatística', 'Estatística descritiva, probabilidade e análise de dados', /variância amostral|probabilidade condicional|distribuição normal/i],
  ['Informática e Comportamentos Digitais', 'Sistemas, redes, segurança, LGPD e inteligência artificial', /DNS|phishing|alucinar/i],
  ['Vendas, Negociação e Atendimento', 'Atendimento, venda consultiva, negociação e CRM', /jornada|venda casada|resolução no primeiro contato/i],
];

test('M01–M09: os guias recebem aprofundamento transversal específico da disciplina', () => {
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

test('M06: the annuity example rounds the Price installment correctly', () => {
  const lesson = getLesson('Matemática Financeira', {
    title: 'Séries de pagamentos (anuidades) e sistemas de amortização',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ') + ' ' + lesson.example;
  assert.match(text, /aproximadamente R\$ 408,03/);
  assert.doesNotMatch(text, /R\$ 408,04/);
});

test('M07: Bayes example respects the base rate and false-positive rate', () => {
  const lesson = getLesson('Noções de Probabilidade e Estatística', {
    title: 'Probabilidade condicional e independência de eventos',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ') + ' ' + lesson.example;
  assert.match(text, /P\(Bⱼ\|A\)/);
  assert.match(text, /1% realmente fraudulenta/);
  assert.match(text, /9\/\(9\+49,5\)≈15,4%/);
});

test('Língua Portuguesa: ortografia é ensinada em blocos separados e conectada à matéria', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Ortografia e acentuação' });
  const headings = lesson.sections.map(([heading]) => heading);
  assert.ok(headings.some(x => /Alfabeto e sistema ortográfico/.test(x)));
  assert.ok(headings.some(x => /Trema: o que mudou/.test(x)));
  assert.ok(headings.some(x => /Hífen com prefixos/.test(x)));
  assert.ok(headings.some(x => /Acentuação: identifique/.test(x)));
  assert.ok(headings.some(x => /Como a Língua Portuguesa funciona no texto/.test(x)));
  assert.ok(headings.some(x => /Integração e revisão da matéria/.test(x)));
  assert.ok(lesson.sections.every(([heading, body]) => heading && body && body.length >= 100));
});

test('M05: o MED 2.0 é explicado com os prazos atuais sem misturar o fluxo anterior', () => {
  const lesson = getLesson('Conhecimentos Bancários e Securitários', {
    title: 'Open Finance, Pix, meios eletrônicos e moedas digitais',
  });
  const medSection = lesson.sections.find(([heading]) => /Mecanismo Especial de Devolução/i.test(heading));
  assert.ok(medSection, 'Seção do MED ausente');
  assert.match(medSection[1], /MED 2\.0/);
  assert.match(medSection[1], /80 dias/);
  assert.match(medSection[1], /7 dias/);
  assert.match(medSection[1], /48 horas/);
  assert.match(medSection[1], /prazo de até 11 dias para solicitações procedentes com recursos disponíveis/);
  assert.doesNotMatch(medSection[1], /96 horas|por até 90 dias/);
});
