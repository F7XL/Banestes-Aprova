import test from 'node:test';
import assert from 'node:assert/strict';
import { buildResearchQuery, normalizeResearchResponse } from '../src/lib/trilora-research.js';

test('research query is trimmed and capped', () => {
  assert.equal(buildResearchQuery('  BANESTES   FCC  '), 'BANESTES FCC');
  assert.equal(buildResearchQuery('x'), '');
  assert.equal(buildResearchQuery('a'.repeat(200)).length, 180);
});

test('normalizer keeps HTTPS sources and rejects unsafe URLs', () => {
  const result = normalizeResearchResponse({ results: [
    { title: 'Official', url: 'https://gov.br/edital', official: true },
    { title: 'Unsafe', url: 'javascript:alert(1)' },
    { title: 'HTTP', url: 'http://example.com' },
  ] });
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].official, true);
});
