import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getVerticalizedTopicStatus } from '../src/lib/verticalized-edital.js';

test('classifies verticalized edital topics as not started, in practice, pending review or completed', () => {
  assert.deepEqual(getVerticalizedTopicStatus({ done: false, due: false, practiced: false }), { id: 'not-started', label: 'Não iniciado' });
  assert.deepEqual(getVerticalizedTopicStatus({ done: false, due: false, practiced: true }), { id: 'practice', label: 'Em prática' });
  assert.deepEqual(getVerticalizedTopicStatus({ done: true, due: false, practiced: true }), { id: 'completed', label: 'Concluído' });
  assert.deepEqual(getVerticalizedTopicStatus({ done: true, due: true, practiced: true }), { id: 'review', label: 'Revisão pendente' });
});

test('subjects page exposes the rescued verticalized edital coverage view', () => {
  const subjects = readFileSync(new URL('../src/pages/SubjectsPage.jsx', import.meta.url), 'utf8');
  const tracker = readFileSync(new URL('../src/components/VerticalizedEdital.jsx', import.meta.url), 'utf8');

  assert.match(subjects, /<VerticalizedEdital grouped=\{grouped\} done=\{done\} studyCycle=\{studyCycle\} onOpenTopic=\{openStudyTopic\}\/>/);
  assert.match(tracker, /EDITAL VERTICALIZADO/);
  assert.match(tracker, /Cobertura por tópico/);
  assert.match(tracker, /Revisão pendente/);
  assert.match(tracker, /Sem questões respondidas/);
  assert.match(tracker, /aria-expanded=\{isExpanded\}/);
  assert.match(tracker, /aria-labelledby="verticalized-edital-title"/);
});
