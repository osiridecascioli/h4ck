import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { applyManualHack, startManualHack, stopManualHack } from '../src/v2/phase3-manual.js';
import { createStateV2 } from '../src/v2/state.js';

function setup() {
  const s = createStateV2();
  s.phase = 'phase3';
  s.phase3.megacorp.hp = 5000;
  s.phase3.megacorp.damage = 0;
  s.phase3.machines = [{ id: 'n1', type: 'balanced', task: 'HACK', tier: 0 }];
  return s;
}

describe('applyManualHack', () => {
  it('deals damage to megacorp', () => {
    const s = setup();
    applyManualHack(s);
    assert.ok(s.phase3.megacorp.damage > 0);
  });

  it('increments counter and total', () => {
    const s = setup();
    applyManualHack(s);
    assert.equal(s.phase3.manualHacks, 1);
    assert.equal(s.phase3.manualHackDmgTotal, s.phase3.megacorp.damage);
  });

  it('adds a feed line', () => {
    const s = setup();
    const before = s.phase3.feed.length;
    applyManualHack(s);
    assert.equal(s.phase3.feed.length, before + 1);
    assert.ok(s.phase3.feed[s.phase3.feed.length - 1].includes('[MANUAL]'));
  });

  it('sets flash with dmg', () => {
    const s = setup();
    applyManualHack(s);
    assert.ok(s.flash);
    assert.ok(s.flash.dmg > 0);
  });

  it('accumulates damage across multiple hacks', () => {
    const s = setup();
    applyManualHack(s);
    applyManualHack(s);
    applyManualHack(s);
    assert.equal(s.phase3.manualHacks, 3);
    assert.equal(s.phase3.manualHackDmgTotal, s.phase3.megacorp.damage);
  });
});

describe('startManualHack', () => {
  it('sets manualHacking to true and assigns zero-day job', () => {
    const s = setup();
    startManualHack(s);
    assert.equal(s.phase3.manualHacking, true);
    assert.ok(s.job);
    assert.equal(s.job.name, 'ZERO-DAY');
  });
});

describe('stopManualHack', () => {
  it('clears manual hacking state', () => {
    const s = setup();
    startManualHack(s);
    s.currentSymbol = '#';
    s.sequence = ['#', '@'];
    stopManualHack(s);
    assert.equal(s.phase3.manualHacking, false);
    assert.equal(s.currentSymbol, null);
    assert.deepEqual(s.sequence, []);
  });
});
