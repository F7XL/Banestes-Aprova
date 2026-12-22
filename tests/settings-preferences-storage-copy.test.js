import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('settings accurately explains that appearance preferences are local to this browser and device', () => {
  const source = readFileSync(new URL('../src/components/SettingsPanel.jsx', import.meta.url), 'utf8');
  assert.match(source, /As escolhas são salvas automaticamente neste navegador/);
  assert.match(source, /salvas neste navegador e neste dispositivo/);
  assert.match(source, /não são sincronizadas automaticamente com outros dispositivos/);
  assert.doesNotMatch(source, /preferências ficam vinculadas ao seu usuário neste navegador/);
});
