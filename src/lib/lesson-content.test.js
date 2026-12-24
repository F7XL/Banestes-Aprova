import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from './lesson-content.js';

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
