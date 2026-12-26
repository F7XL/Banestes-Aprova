import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');

test('Node runtime is consistent across package, nvmrc, CI, and developer documentation', () => {
  const packageJson = JSON.parse(read('package.json'));
  const workflow = read('.github/workflows/validate.yml');
  const docs = [
    read('README.md'),
    read('docs/LOCAL-DEVELOPMENT.md'),
    read('docs/ARCHITECTURE.md'),
  ].join('\n');

  assert.equal(read('.nvmrc').trim(), '26');
  assert.equal(packageJson.engines.node, '26.x');
  assert.match(workflow, /node-version-file:\s*\.nvmrc/);
  assert.match(docs, /Node(?:\.js)? 26/);
  assert.doesNotMatch(docs, /Node(?:\.js)? 22/);
});

test('Supabase operations documentation records the migration drift and versioned set-username function', () => {
  const operations = read('docs/SUPABASE-OPERATIONS.md');
  const architecture = read('docs/ARCHITECTURE.md');

  assert.match(operations, /Migrations registradas remotamente: \*\*15\*\*/i);
  assert.match(operations, /Arquivos SQL em `supabase\/migrations\/`: \*\*6\*\*/i);
  assert.match(operations, /set-username/);
  assert.match(architecture, /supabase\/functions\/set-username\/index\.ts/);
  assert.match(read('supabase/functions/set-username/index.ts'), /auth\.getUser\(token\)/);
});
