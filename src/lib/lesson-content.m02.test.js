import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from './lesson-content.test-helper.js';

const subject = 'Matemática/Raciocínio Lógico e Quantitativo';
const topics = [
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
];

test('M02: todos os dez tópicos do edital recebem teoria aprofundada específica', () => {
  for (const title of topics) {
    const lesson = getLesson(subject, { title });
    assert.ok(lesson, `Aula ausente: ${title}`);
    assert.ok(lesson.title && lesson.intro, `Título ou introdução ausente: ${title}`);
    assert.ok(Array.isArray(lesson.sections), `Seções ausentes: ${title}`);
    assert.ok(lesson.sections.length >= 6, `Aprofundamento insuficiente: ${title}`);
    assert.ok(lesson.sections.every(([heading, body]) => heading && body && body.length >= 100), `Seção superficial ou incompleta: ${title}`);
    assert.ok(lesson.example && lesson.example.length >= 80, `Exemplo resolvido ausente: ${title}`);
    assert.ok(lesson.videoUrl, `Videoaula complementar ausente: ${title}`);
  }
});

test('M02: a teoria de contagem distingue permutação, arranjo e combinação', () => {
  const lesson = getLesson(subject, { title: topics[9] });
  const text = lesson.sections.map(section => section.join(' ')).join(' ').toLowerCase();
  assert.match(text, /permutação simples/);
  assert.match(text, /arranjo simples/);
  assert.match(text, /combinação simples/);
  assert.match(text, /ordem importa/);
});

test('M02: estatística diferencia variância populacional e amostral', () => {
  const lesson = getLesson(subject, { title: topics[7] });
  const text = lesson.sections.map(section => section.join(' ')).join(' ').toLowerCase();
  assert.match(text, /variância populacional/);
  assert.match(text, /variância amostral/);
  assert.match(text, /n−1/);
});
