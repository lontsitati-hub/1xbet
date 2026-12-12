import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { getReferenceCountdown } = require('../src/components/reference/referenceCountdown.ts');

const now = Date.parse('2026-12-12T20:00:00Z');
const at = seconds => new Date(now + seconds * 1000).toISOString();

test('un vrai événement futur affiche les heures, minutes et secondes', () => {
  const value = getReferenceCountdown({ scheduledAt: at(3661), now });
  assert.equal(value.remaining, 3661);
  assert.equal(value.isSoon, true);
  assert.deepEqual(value.parts, [1, 1, 1]);
});

test('une date absente ou invalide ne produit aucun décompte', () => {
  for (const scheduledAt of [undefined, null, '', 'invalid-date']) {
    const value = getReferenceCountdown({ scheduledAt, now });
    assert.equal(value.remaining, 0);
    assert.equal(value.isSoon, false);
  }
});

test('les événements en direct et les démonstrations ne simulent pas de date', () => {
  for (const flags of [{ live: true }, { demo: true }]) {
    const value = getReferenceCountdown({ scheduledAt: at(60), now, ...flags });
    assert.equal(value.remaining, 0);
    assert.equal(value.isSoon, false);
  }
});

test('le compte à rebours est borné à zéro après le début', () => {
  for (const seconds of [-60, 0]) {
    const value = getReferenceCountdown({ scheduledAt: at(seconds), now });
    assert.equal(value.remaining, 0);
    assert.equal(value.isSoon, false);
  }
});

test('Soon ne concerne que les événements à moins de vingt-quatre heures', () => {
  assert.equal(getReferenceCountdown({ scheduledAt: at(86399), now }).isSoon, true);
  assert.equal(getReferenceCountdown({ scheduledAt: at(86400), now }).isSoon, false);
  assert.equal(getReferenceCountdown({ scheduledAt: at(90000), now }).isSoon, false);
});

test('une fraction de seconde reste visible jusqu’au début réel', () => {
  const value = getReferenceCountdown({ scheduledAt: new Date(now + 100).toISOString(), now });
  assert.equal(value.remaining, 1);
  assert.deepEqual(value.parts, [0, 0, 1]);
});
