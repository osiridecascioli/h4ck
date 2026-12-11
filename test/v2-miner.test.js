import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getMinerRate, updateMiner } from '../src/v2/cryptominer.js';
import { createStateV2 } from '../src/v2/state.js';

describe('getMinerRate', () => {
  it('level 0 → 0', () => {
    assert.equal(getMinerRate(0, 0), 0);
  });

  it('level 1 → $50/s', () => {
    assert.equal(getMinerRate(1, 0), 50);
  });

  it('level 2 → $150/s', () => {
    assert.equal(getMinerRate(2, 0), 150);
  });

  it('level 3 → $400/s', () => {
    assert.equal(getMinerRate(3, 0), 400);
  });

  it('overclock v1 → 1.5x', () => {
    assert.equal(getMinerRate(1, 1), 75);
    assert.equal(getMinerRate(2, 1), 225);
  });

  it('overclock v2 → 2x', () => {
    assert.equal(getMinerRate(1, 2), 100);
    assert.equal(getMinerRate(3, 2), 800);
  });
});

describe('updateMiner', () => {
  it('no miner → no change', () => {
    const s = createStateV2();
    s.upgrades.cryptominer = 0;
    updateMiner(s, 2000);
    assert.equal(s.money, 0);
  });

  it('ticks after 1s → adds money', () => {
    const s = createStateV2();
    s.upgrades.cryptominer = 1;
    updateMiner(s, 1001);
    assert.equal(s.money, 50);
    assert.equal(s.walletDisplay, 50);
  });

  it('accumulates over multiple calls', () => {
    const s = createStateV2();
    s.upgrades.cryptominer = 1;
    updateMiner(s, 1001);
    updateMiner(s, 1000);
    updateMiner(s, 1000);
    assert.equal(s.money, 150);
  });

  it('adds to miner log', () => {
    const s = createStateV2();
    s.upgrades.cryptominer = 1;
    updateMiner(s, 1001);
    assert.ok(s.minerLog.length > 0);
    assert.ok(s.minerLog.some((l) => l.includes('reward')));
  });

  it('caps miner log at 20 lines', () => {
    const s = createStateV2();
    s.upgrades.cryptominer = 1;
    for (let i = 0; i < 15; i++) {
      updateMiner(s, 1001);
    }
    assert.ok(s.minerLog.length <= 20);
  });
});
