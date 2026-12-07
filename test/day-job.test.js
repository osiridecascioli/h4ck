import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createState, startHack } from '../src/game.js';
import { getConfig } from '../src/config/config.js';

function getDayJobIndex(state) {
  return state.jobs.findIndex((j) => j.isDayJob);
}

describe('Day Job', () => {
  it('è sempre presente nella lista job', () => {
    const s = createState();
    const idx = getDayJobIndex(s);
    assert.ok(idx >= 0, 'Day Job non trovato');
    assert.equal(s.jobs[idx].isDayJob, true);
  });

  it('è in fondo alla lista', () => {
    const s = createState();
    const idx = getDayJobIndex(s);
    assert.equal(idx, s.jobs.length - 1);
  });

  it('reward è quello del config', () => {
    const s = createState();
    const idx = getDayJobIndex(s);
    assert.equal(s.jobs[idx].reward, getConfig().dayJob.reward);
  });

  it('click dà reward immediato senza hack state', () => {
    const s = createState();
    s.actionsLeft = 3;
    const idx = getDayJobIndex(s);
    const moneyBefore = s.money;

    startHack(s, idx);

    assert.equal(s.hack, null, 'non deve creare stato hack');
    assert.ok(s.money > moneyBefore, 'deve dare reward');
    assert.equal(s.actionsLeft, 2, 'deve consumare 1 azione');
  });

  it('non modifica il combo', () => {
    const s = createState();
    s.actionsLeft = 3;
    s.combo = 2;
    const idx = getDayJobIndex(s);

    startHack(s, idx);

    assert.equal(s.combo, 2, 'combo non deve cambiare');
  });

  it('non incrementa detection', () => {
    const s = createState();
    s.actionsLeft = 3;
    const idx = getDayJobIndex(s);

    startHack(s, idx);

    assert.equal(s.detection, 0, 'detection non deve cambiare');
  });

  it('non funziona senza azioni', () => {
    const s = createState();
    s.actionsLeft = 0;
    const idx = getDayJobIndex(s);
    const moneyBefore = s.money;

    startHack(s, idx);

    assert.equal(s.money, moneyBefore, 'nessun reward');
  });

  it('è ripetibile nello stesso giorno', () => {
    const s = createState();
    s.actionsLeft = 3;
    const idx = getDayJobIndex(s);

    startHack(s, idx);
    startHack(s, idx);

    assert.equal(s.actionsLeft, 1, 'due azioni consumate');
    assert.equal(s.money, getConfig().dayJob.reward * 2);
  });

  it('incrementa stats.hacked e stats.earned', () => {
    const s = createState();
    s.actionsLeft = 1;
    const idx = getDayJobIndex(s);

    startHack(s, idx);

    assert.equal(s.stats.hacked, 1);
    assert.equal(s.stats.earned, getConfig().dayJob.reward);
  });
});
