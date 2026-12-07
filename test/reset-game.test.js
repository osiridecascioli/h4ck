import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createState, resetGame, nextDay } from '../src/game.js';
import { buyUpgrade } from '../src/systems/upgrades.js';

describe('resetGame', () => {
  it('ripristina money, day, detection a zero', () => {
    const s = createState();
    s.money = 50000;
    s.day = 10;
    s.detection = 5;

    resetGame(s);

    assert.equal(s.money, 0);
    assert.equal(s.day, 1);
    assert.equal(s.detection, 0);
  });

  it('ripristina azioni al valore base', () => {
    const s = createState();
    s.actionsPerDay = 7;
    s.actionsLeft = 0;

    resetGame(s);

    assert.equal(s.actionsPerDay, 1); // Day 1: 1 azione
    assert.equal(s.actionsLeft, 1);
  });

  it('resetta combo', () => {
    const s = createState();
    s.combo = 4;

    resetGame(s);

    assert.equal(s.combo, 0);
  });

  it('cancella tutti gli upgrade', () => {
    const s = createState();
    s.money = 100000;
    buyUpgrade(s, 'decoder_v2');
    buyUpgrade(s, 'ram_v2');
    assert.equal(s.upgrades.size, 2);

    resetGame(s);

    assert.equal(s.upgrades.size, 0);
  });

  it('resetta gameOver e finaleComplete', () => {
    const s = createState();
    s.gameOver = true;
    s.finaleComplete = true;

    resetGame(s);

    assert.equal(s.gameOver, false);
    assert.equal(s.finaleComplete, false);
  });

  it('resetta hack, showDayEnd, showRig', () => {
    const s = createState();
    s.hack = { some: 'hack' };
    s.showDayEnd = true;
    s.showRig = true;

    resetGame(s);

    assert.equal(s.hack, null);
    assert.equal(s.showDayEnd, false);
    assert.equal(s.showRig, false);
  });

  it('resetta stats', () => {
    const s = createState();
    s.stats = { earned: 1000, spent: 500, hacked: 5, failed: 2, skipped: 1 };

    resetGame(s);

    assert.deepEqual(s.stats, { earned: 0, spent: 0, hacked: 0, failed: 0, skipped: 0 });
  });

  it('genera nuovi target', () => {
    const s = createState();
    const oldTargets = s.jobs;

    resetGame(s);

    assert.notEqual(s.jobs, oldTargets);
    assert.equal(s.jobs.length, 2); // Day 1: 2 job, no Day Job
  });

  it('effetti visivi resettati', () => {
    const s = createState();
    s.effects = [{ text: 'test' }];

    resetGame(s);

    assert.deepEqual(s.effects, []);
  });
});
