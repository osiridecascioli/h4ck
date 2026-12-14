import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getMinerRate, updateMiner } from '../src/v2/cryptominer.js';
import { createStateV2 } from '../src/v2/state.js';

describe('getMinerRate', () => {
  it('level 0 → 0', () => {
    assert.equal(getMinerRate(0, 0), 0);
  });

  it('level 1 → $200/s', () => {
    assert.equal(getMinerRate(1, 0), 200);
  });

  it('level 2 → $600/s', () => {
    assert.equal(getMinerRate(2, 0), 600);
  });

  it('level 3 → $1500/s', () => {
    assert.equal(getMinerRate(3, 0), 1500);
  });

  it('overclock v1 → 1.5x', () => {
    assert.equal(getMinerRate(1, 1), 300);
    assert.equal(getMinerRate(2, 1), 900);
  });

  it('overclock v2 → 2x', () => {
    assert.equal(getMinerRate(1, 2), 400);
    assert.equal(getMinerRate(3, 2), 3000);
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
    assert.equal(s.money, 200);
    assert.equal(s.walletDisplay, 200);
  });

  it('accumulates over multiple calls', () => {
    const s = createStateV2();
    s.upgrades.cryptominer = 1;
    updateMiner(s, 1001);
    updateMiner(s, 1000);
    updateMiner(s, 1000);
    assert.equal(s.money, 600);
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
