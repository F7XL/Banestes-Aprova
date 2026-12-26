import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const pomodoroSource = readFileSync(new URL('../src/components/Pomodoro.jsx', import.meta.url), 'utf8');
const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

test('Pomodoro defaults sessions to a stable empty array so the cloud-session effect cannot loop', () => {
  assert.match(pomodoroSource, /const EMPTY_SESSIONS\s*=\s*Object\.freeze\(\[\]\)/);
  assert.match(pomodoroSource, /sessions\s*=\s*EMPTY_SESSIONS/);
  assert.doesNotMatch(pomodoroSource, /sessions\s*=\s*\[\]/);
  assert.match(pomodoroSource, /setCloudSessions\(current=>current===sessions\?current:sessions\)/);
});

test('authenticated shell keeps Pomodoro mounted beside lazy Biblioteca and Configurações views', () => {
  assert.match(appSource, /React\.lazy\(\(\)\s*=>\s*import\('\.\/components\/SettingsPanel\.jsx'\)\)/);
  assert.match(appSource, /<Pomodoro[\s\S]*userId=\{session\.user\.id\}/);
  assert.match(appSource, /page==='library'/);
  assert.match(appSource, /page==='settings'/);
});
