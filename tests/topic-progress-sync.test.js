import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeTopicProgressState,
  normalizeTopicProgressOutbox,
  queueTopicProgressUpdate,
  removeSyncedTopicProgressRows,
} from '../src/lib/topic-progress-sync.js';

const userId = 'user-1';
const validIds = new Set(['topic-1', 'topic-2']);

test('a fila mantém somente a atualização mais recente por tópico e usuário', () => {
  const rows = [
    { user_id: userId, topic_id: 'topic-1', status: 'completed', queued_at: '2026-12-20T10:00:00.000Z' },
    { user_id: userId, topic_id: 'topic-1', status: 'not_started', queued_at: '2026-12-20T10:01:00.000Z' },
    { user_id: 'other-user', topic_id: 'topic-2', status: 'completed', queued_at: '2026-12-20T10:02:00.000Z' },
    { user_id: userId, topic_id: 'invalid-topic', status: 'completed', queued_at: '2026-12-20T10:03:00.000Z' },
    { user_id: userId, topic_id: 'topic-2', status: 'invalid', queued_at: '2026-12-20T10:04:00.000Z' },
  ];

  assert.deepEqual(
    normalizeTopicProgressOutbox(rows, userId, validIds).map(({ topic_id, status }) => ({ topic_id, status })),
    [{ topic_id: 'topic-1', status: 'not_started' }],
  );
});

test('uma nova alternância substitui a pendência anterior sem perder a ordem', () => {
  const first = queueTopicProgressUpdate([], userId, 'topic-1', true, '2026-12-20T10:00:00.000Z');
  const second = queueTopicProgressUpdate(first, userId, 'topic-1', false, '2026-12-20T10:00:00.000Z');

  assert.equal(second.length, 1);
  assert.equal(second[0].status, 'not_started');
  assert.equal(second[0].last_studied_at, null);
  assert.equal(Date.parse(second[0].queued_at), Date.parse(first[0].queued_at) + 1);
});

test('o progresso pendente local prevalece sobre uma leitura remota antiga', () => {
  const pending = queueTopicProgressUpdate([], userId, 'topic-1', true, '2026-12-20T10:00:00.000Z');

  assert.deepEqual(
    mergeTopicProgressState(
      { 'topic-1': false, 'topic-2': true, unknown: true },
      [{ topic_id: 'topic-1', status: 'not_started' }, { topic_id: 'topic-2', status: 'not_started' }],
      pending,
      userId,
      validIds,
    ),
    { 'topic-1': true, 'topic-2': false },
  );
});

test('a confirmação remove somente a versão enviada, preservando uma edição concorrente', () => {
  const sent = queueTopicProgressUpdate([], userId, 'topic-1', true, '2026-12-20T10:00:00.000Z');
  const latest = queueTopicProgressUpdate(sent, userId, 'topic-1', false, '2026-12-20T10:00:00.000Z');

  assert.deepEqual(removeSyncedTopicProgressRows(latest, sent), latest);
  assert.deepEqual(removeSyncedTopicProgressRows(sent, sent), []);
});

test('dados inválidos e usuário ausente não entram na fila', () => {
  assert.deepEqual(normalizeTopicProgressOutbox(null, userId), []);
  assert.deepEqual(queueTopicProgressUpdate([], '', 'topic-1', true), []);
  assert.deepEqual(queueTopicProgressUpdate([], userId, 'topic-1', 'true'), []);
});
