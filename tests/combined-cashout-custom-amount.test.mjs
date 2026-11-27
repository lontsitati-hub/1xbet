import assert from 'node:assert/strict';
import test from 'node:test';
import combinedCashout from '../src/utils/combinedCashout.ts';

const { getCombinedCashoutState } = combinedCashout;

const event = (overrides = {}) => ({
  id: 'event-1',
  sport: 'Football',
  tournament: 'Championnat',
  date: '26.11.2026',
  team1: 'Équipe A',
  team2: 'Équipe B',
  team1CountryCode: 'CM',
  team2CountryCode: 'CM',
  betType: '1X2. V1',
  odd: 3,
  status: 'Accepté',
  ...overrides,
});

const slip = (overrides = {}) => ({
  id: 'coupon-1',
  type: 'Combiné',
  date: '26.11.2026',
  eventCount: 1,
  finishedCount: 0,
  totalOdds: 3,
  stake: 1000,
  potentialGain: 3000,
  status: 'Accepté',
  events: [event()],
  ...overrides,
});

test('le montant automatique proposé reste inférieur à la mise', () => {
  const state = getCombinedCashoutState(slip({ type: 'Simple', sellAmount: 0 }));
  assert.ok(state.sellAmount < slip().stake);
  assert.ok(state.sellAmount >= 1);
});
test('un montant personnalisé est conservé avant le début du match', () => {
  const state = getCombinedCashoutState(slip({ type: 'Simple', sellAmount: 1250 }));
  assert.equal(state.sellAmount, 1250);
  assert.equal(state.maximumAmount, 3000);
});

test('un montant personnalisé continue à évoluer dès que le match est en direct', () => {
  const state = getCombinedCashoutState(slip({ sellAmount: 1250, events: [event({ isLive: true, liveTime: '12\'' })] }));
  assert.ok(state.isLive);
  assert.ok(state.sellAmount > 1250);
  assert.ok(state.sellAmount <= state.maximumAmount);
});

test('le bouton Vendre ne dépasse jamais mise multipliée par la cote', () => {
  const state = getCombinedCashoutState(slip({ sellAmount: 99999 }));
  assert.equal(state.maximumAmount, 3000);
  assert.equal(state.sellAmount, 3000);
});
