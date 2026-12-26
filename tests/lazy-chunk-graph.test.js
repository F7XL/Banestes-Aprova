import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcRoot = join(repoRoot, 'src');

function readSrc(relativePath) {
  return readFileSync(join(srcRoot, relativePath), 'utf8');
}

function collectLazySpecifiers(source) {
  return [...source.matchAll(/lazy\(\(\)\s*=>\s*import\(['"]([^'"]+)['"]\)\)/g)].map((match) => match[1]);
}

function resolveSrcImport(fromFile, specifier) {
  if (!specifier.startsWith('.')) return null;
  const base = resolve(dirname(fromFile), specifier);
  const candidates = [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js'), join(base, 'index.jsx')];
  return candidates.find((candidate) => existsSync(candidate)) || null;
}

function walkStaticImports(entryFile, seen = new Set()) {
  if (!entryFile || seen.has(entryFile)) return seen;
  seen.add(entryFile);
  const source = readFileSync(entryFile, 'utf8');
  for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    const resolved = resolveSrcImport(entryFile, match[1]);
    if (resolved) walkStaticImports(resolved, seen);
  }
  return seen;
}

test('lazy-loaded views do not import App.jsx or LibraryPage through their static graph', () => {
  const appFile = join(srcRoot, 'App.jsx');
  const libraryFile = join(srcRoot, 'pages/LibraryPage.jsx');
  const lazySpecs = [
    ...collectLazySpecifiers(readSrc('App.jsx')).map((specifier) => resolveSrcImport(appFile, specifier)),
    ...collectLazySpecifiers(readSrc('pages/LibraryPage.jsx')).map((specifier) => resolveSrcImport(libraryFile, specifier)),
  ];

  assert.ok(lazySpecs.length >= 4, 'expected LandingPage, SettingsPanel, GlossaryMaterial and EveDayMaterial');
  for (const entry of lazySpecs) {
    assert.ok(entry, 'lazy specifier must resolve to a source file');
    const graph = walkStaticImports(entry);
    assert.equal(graph.has(appFile), false, `${entry} must not import App.jsx`);
    assert.equal(graph.has(libraryFile), false, `${entry} must not import LibraryPage.jsx`);
  }
});

test('production lazy chunks stay acyclic with the entry bundle', async () => {
  const outDir = mkdtempSync(join(tmpdir(), 'trilora-lazy-chunk-graph-'));
  try {
    await build({
      configFile: join(repoRoot, 'vite.config.js'),
      root: repoRoot,
      logLevel: 'error',
      build: { outDir, emptyOutDir: true },
    });

    const assetsDir = join(outDir, 'assets');
    const files = readdirSync(assetsDir).filter((name) => name.endsWith('.js'));
    const indexFile = files.find((name) => name.startsWith('index-'));
    assert.ok(indexFile, 'production build must emit an index entry chunk');

    const lazyChunks = files.filter((name) =>
      /^(LandingPage|SettingsPanel|GlossaryMaterial|EveDayMaterial|lesson-content|quiz-content)-/.test(name),
    );
    assert.ok(lazyChunks.length >= 4, `expected lazy chunks, got ${lazyChunks.join(', ')}`);

    for (const chunkName of lazyChunks) {
      const source = readFileSync(join(assetsDir, chunkName), 'utf8');
      assert.doesNotMatch(
        source,
        /from\s*["']\.\/index-[^"']+\.js["']/,
        `${chunkName} must not import the entry bundle`,
      );
      assert.doesNotMatch(source, /from\s*["'][^"']*App\.jsx["']/);
    }

    const indexSource = readFileSync(join(assetsDir, indexFile), 'utf8');
    assert.match(indexSource, /import\("\.\/SettingsPanel-[^"]+\.js"\)/);
    assert.match(indexSource, /import\("\.\/GlossaryMaterial-[^"]+\.js"\)/);
    assert.match(indexSource, /import\("\.\/EveDayMaterial-[^"]+\.js"\)/);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});

test('loads the large lesson-content module only after a study topic is opened', () => {
  const appSource = readSrc('App.jsx');
  assert.match(appSource, /const openTopic=page==='subjects'\?findOpenStudyTopic\(expanded,topics\):null/);
  assert.match(appSource, /const needsLessonCore=page==='subjects'&&Boolean\(openTopic\)&&!lessonModules\?\.lesson/);
  assert.match(appSource, /const needsSubject=page==='subjects'&&Boolean\(openTopic\)&&Boolean\(subjectKey\)/);
  assert.match(appSource, /loadSubjectLessonContent\(subjectKey\)/);
  const subjectsSource = readSrc('pages/SubjectsPage.jsx');
  assert.match(subjectsSource, /lessonModules\.subjectKey !== openSubject\.name/);
  assert.match(appSource, /const needsQuiz=\['subjects','mock'\]\.includes\(page\)&&!lessonModules\?\.quiz/);
});

test('production build emits one independent lazy chunk for each discipline lesson module', async () => {
  const outDir = mkdtempSync(join(tmpdir(), 'trilora-discipline-chunks-'));
  try {
    await build({
      configFile: join(repoRoot, 'vite.config.js'),
      root: repoRoot,
      logLevel: 'error',
      build: { outDir, emptyOutDir: true },
    });

    const assetsDir = join(outDir, 'assets');
    const files = readdirSync(assetsDir).filter((name) => name.endsWith('.js'));
    const disciplineChunks = files.filter((name) =>
      /^m0[1-9]-(portuguese|logic|market|ethics|banking|financial-math|statistics|digital|sales)-/.test(name),
    );
    assert.equal(disciplineChunks.length, 9, `expected nine independent discipline chunks, got ${disciplineChunks.join(', ')}`);

    const emittedSource = files.map((name) => readFileSync(join(assetsDir, name), 'utf8')).join('\n');
    for (const chunkName of [
      'm01-portuguese', 'm02-logic', 'm03-market', 'm04-ethics', 'm05-banking',
      'm06-financial-math', 'm07-statistics', 'm08-digital', 'm09-sales',
    ]) {
      assert.match(emittedSource, new RegExp(`import\\(["']\\./${chunkName}-[^"']+\\.js["']\\)`), `${chunkName} must be reached through a dynamic import`);
    }
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});
