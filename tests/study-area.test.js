import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateReadingMinutes,
  extractLessonContrast,
  findOpenStudyTopic,
  journeyNodeState,
  journeyStatusLabel,
  studyAreaMode,
  topicCycleIndex,
  topicCycleState,
} from '../src/lib/study-area.js';

test('maps topic stages onto the four-step cycle', () => {
  assert.equal(topicCycleIndex('theory'), 0);
  assert.equal(topicCycleIndex('practice'), 1);
  assert.equal(topicCycleIndex('verification'), 2);
  assert.equal(topicCycleIndex('review'), 3);
  assert.equal(topicCycleIndex('complete'), 4);
  assert.equal(topicCycleState('practice', 'theory'), 'done');
  assert.equal(topicCycleState('practice', 'practice'), 'current');
  assert.equal(topicCycleState('practice', 'review'), 'upcoming');
  assert.equal(topicCycleState('complete', 'review'), 'done');
});

test('classifies journey nodes without creating a new access lock', () => {
  const orderedIds = ['a', 'b', 'c', 'd'];
  assert.equal(journeyNodeState({ topicId: 'a', currentTopicId: 'b', done: { a: true }, orderedIds }), 'done');
  assert.equal(journeyNodeState({ topicId: 'b', currentTopicId: 'b', done: { a: true }, orderedIds }), 'current');
  assert.equal(journeyNodeState({ topicId: 'c', currentTopicId: 'b', done: { a: true }, orderedIds }), 'next');
  assert.equal(journeyNodeState({ topicId: 'd', currentTopicId: 'b', done: { a: true }, orderedIds }), 'locked');
  assert.equal(journeyStatusLabel({ state: 'current', stage: 'practice' }), 'Em andamento · prática');
  assert.equal(journeyStatusLabel({ state: 'done', accuracy: 80 }), 'Concluído · 80%');
});

test('estimates reading time and extracts contrast when the lesson provides it', () => {
  assert.equal(estimateReadingMinutes({ intro: 'uma duas tres', sections: [['T', 'quatro cinco']] }), 1);
  assert.deepEqual(
    extractLessonContrast({ contrast: { right: 'Havia documentos.', wrong: 'Houveram falhas.' } }),
    { right: 'Havia documentos.', wrong: 'Houveram falhas.' },
  );
  assert.equal(extractLessonContrast({ example: 'Sem contraste explícito.' }), null);
});

test('opens theory or questions from the saved topic stage', () => {
  assert.equal(studyAreaMode('theory'), 'theory');
  assert.equal(studyAreaMode('complete'), 'theory');
  assert.equal(studyAreaMode('practice'), 'questions');
  assert.equal(findOpenStudyTopic({ 'topic-abc': true, math: true }, [{ id: 'abc', title: 'Funções' }])?.id, 'abc');
});
