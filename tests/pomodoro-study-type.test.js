import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPomodoroSessionNotes,
  createPomodoroState,
  getPomodoroStudyType,
  normalizePomodoroState,
  normalizePomodoroStudyType,
  summarizePomodoroStudyTypes,
} from '../src/lib/pomodoro.js';
import { buildPerformanceDashboard } from '../src/lib/performance-dashboard.js';

test('defaults unknown Pomodoro study types to theory and persists the choice', () => {
  assert.equal(normalizePomodoroStudyType('questoes'), 'questoes');
  assert.equal(normalizePomodoroStudyType('simulado'), 'teoria');
  assert.equal(createPomodoroState().studyType, 'teoria');
  assert.equal(normalizePomodoroState({ version: 2, phase: 'focus', remainingMs: 1000, studyType: 'revisao' }).studyType, 'revisao');
});

test('stores the study type inside Pomodoro session notes JSON', () => {
  const notes = buildPomodoroSessionNotes({ subjectName: 'Português', studyType: 'questoes' });
  assert.deepEqual(JSON.parse(notes), {
    source: 'pomodoro',
    subjectName: 'Português',
    focusMinutes: 25,
    studyType: 'questoes',
  });
  assert.equal(getPomodoroStudyType({ session_type: 'study', notes }), 'questoes');
  assert.equal(getPomodoroStudyType({ session_type: 'study', notes: JSON.stringify({ source: 'pomodoro' }) }), 'teoria');
});

test('aggregates Pomodoro time by theory, questions and review', () => {
  const now = Date.parse('2026-12-14T18:00:00.000Z');
  const summary = summarizePomodoroStudyTypes([
    { session_type: 'study', started_at: '2026-12-14T10:00:00.000Z', duration_seconds: 1500, notes: buildPomodoroSessionNotes({ studyType: 'teoria' }) },
    { session_type: 'study', started_at: '2026-12-13T10:00:00.000Z', duration_seconds: 1500, notes: buildPomodoroSessionNotes({ studyType: 'questoes' }) },
    { session_type: 'pomodoro_focus', started_at: '2026-12-12T10:00:00.000Z', duration_seconds: 1500, notes: buildPomodoroSessionNotes({ studyType: 'revisao' }) },
    { session_type: 'simulated_exam', started_at: '2026-12-14T11:00:00.000Z', duration_seconds: 5000, notes: '{}' },
  ], { now });
  assert.equal(summary.seconds, 4500);
  assert.deepEqual(summary.types.map((item) => [item.id, item.percent, item.minutes]), [
    ['teoria', 33, 25],
    ['questoes', 33, 25],
    ['revisao', 33, 25],
  ]);
});

test('publishes the Pomodoro study-type split on the performance dashboard', () => {
  const now = Date.parse('2026-12-14T18:00:00.000Z');
  const dashboard = buildPerformanceDashboard({
    sessions: [
      { session_type: 'study', started_at: '2026-12-14T10:00:00.000Z', duration_seconds: 3000, notes: buildPomodoroSessionNotes({ studyType: 'teoria' }) },
      { session_type: 'study', started_at: '2026-12-14T11:00:00.000Z', duration_seconds: 1500, notes: buildPomodoroSessionNotes({ studyType: 'revisao' }) },
    ],
    now,
  });
  assert.equal(dashboard.studyTypes.minutes, 75);
  assert.equal(dashboard.studyTypes.types.find((item) => item.id === 'teoria').percent, 67);
  assert.equal(dashboard.studyTypes.types.find((item) => item.id === 'revisao').percent, 33);
});
