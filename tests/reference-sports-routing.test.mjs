import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { normalizeReferenceLeague } = require('../src/components/reference/referenceSportsRouting.ts');

test('les accès Italie, Portugal et France correspondent aux noms du fournisseur', () => {
  for (const [label, provider] of [['Italie. Série A', 'Italian Serie A'], ['Portugal. Primeira Liga', 'Portuguese Primeira Liga'], ['France. Ligue 1', 'French Ligue 1']]) {
    assert.equal(normalizeReferenceLeague(label), normalizeReferenceLeague(provider));
  }
});

test('une compétition inconnue garde sa propre identité', () => {
  assert.equal(normalizeReferenceLeague('  Test League  '), 'test league');
  assert.notEqual(normalizeReferenceLeague('French Ligue 2'), normalizeReferenceLeague('France. Ligue 1'));
  assert.notEqual(normalizeReferenceLeague('Serie A (Italie)'), normalizeReferenceLeague('Brazil Serie A'));
});

test('la casse, les espaces et les accents ne brisent pas un accès existant', () => {
  assert.equal(normalizeReferenceLeague('ITALIE.  SÉRIE A'), normalizeReferenceLeague('Serie A (Italie)'));
});
