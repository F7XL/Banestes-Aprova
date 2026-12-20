import test from 'node:test';
import assert from 'node:assert/strict';
import { rankLessonSections } from '../src/lib/targeted-theory.js';

const lesson = {
  sections: [
    ['1. Concordância verbal', 'O verbo concorda com o núcleo do sujeito.'],
    ['2. Regência verbal', 'A regência trata da relação entre verbo e complemento.'],
    ['3. Crase', 'A crase ocorre na fusão da preposição a com artigo feminino.'],
  ],
};

test('prioritizes existing lesson sections that match missed diagnostic questions', () => {
  const result = rankLessonSections(lesson, [
    { text: 'Como ocorre a crase antes de palavra feminina?', correct: 1, explanation: 'A crase depende da preposição e do artigo.' },
    { text: 'Qual é a regra de crase?', correct: 0, explanation: 'Observe a fusão da preposição a com o artigo.' },
  ], { 0: 0, 1: 0 });

  assert.equal(result.missedCount, 2);
  assert.equal(result.sections[0].title, '3. Crase');
  assert.ok(result.sections[0].score > 0);
});

test('keeps original lesson order when diagnostic has no errors', () => {
  const result = rankLessonSections(lesson, [{ text: 'Questão', correct: 1 }], { 0: 1 });
  assert.deepEqual(result.sections.map(section => section.title), lesson.sections.map(section => section[0]));
  assert.equal(result.missedCount, 0);
  assert.equal(result.focusedCount, 0);
});

test('does not invent sections or content when no vocabulary matches', () => {
  const result = rankLessonSections(lesson, [
    { text: 'Qual é o elemento apresentado?', correct: 2, explanation: 'A resposta depende do contexto.' },
  ], { 0: 0 });
  assert.equal(result.sections.length, lesson.sections.length);
  assert.ok(result.sections.every(section => lesson.sections.some(original => original[0] === section.title)));
});

test('handles missing lesson sections and malformed diagnostic data safely', () => {
  assert.deepEqual(rankLessonSections(null).sections, []);
  assert.equal(rankLessonSections({ sections: [] }, null).focusedCount, 0);
});

test('does not classify unanswered questions as mistakes after a page reload', () => {
  const result = rankLessonSections(lesson, [
    { text: 'Questão sobre crase', correct: 1, explanation: 'Regra da crase.' },
  ], {});
  assert.equal(result.missedCount, 0);
  assert.equal(result.focusedCount, 0);
  assert.equal(result.sections[0].title, lesson.sections[0][0]);
});
