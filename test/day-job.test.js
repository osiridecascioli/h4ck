import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createState, startHack } from '../src/game.js';
import { generateJobs } from '../src/systems/jobs.js';
import { getConfig } from '../src/config/config.js';

/** Crea stato al giorno 3 (Day Job disponibile). */
function stateWithDayJob() {
  const s = createState();
  s.day = 3; s.actionsPerDay = 3; s.actionsLeft = 3;
  s.jobs = generateJobs(3);
  return s;
}

function getDayJobIndex(state) {
  return state.jobs.findIndex((j) => j.isDayJob);
}

describe('Day Job', () => {
  it('presente dal giorno 3+', () => {
    const s = stateWithDayJob();
    assert.ok(getDayJobIndex(s) >= 0, 'Day Job non trovato al giorno 3');
  });

  it('assente nei giorni 1-2', () => {
    const s = createState(); // day 1
    assert.equal(getDayJobIndex(s), -1, 'Day Job non deve esserci al giorno 1');
  });

  it('è in fondo alla lista', () => {
    const s = stateWithDayJob();
    assert.equal(getDayJobIndex(s), s.jobs.length - 1);
  });

  it('reward è quello del config', () => {
    const s = stateWithDayJob();
    const idx = getDayJobIndex(s);
    assert.equal(s.jobs[idx].reward, getConfig().dayJob.reward);
  });

  it('click dà reward immediato senza hack state', () => {
    const s = stateWithDayJob();
    const idx = getDayJobIndex(s);
    const moneyBefore = s.money;
    startHack(s, idx);
    assert.equal(s.hack, null, 'non deve creare stato hack');
    assert.ok(s.money > moneyBefore, 'deve dare reward');
    assert.equal(s.actionsLeft, 2, 'deve consumare 1 azione');
  });

  it('non modifica il combo', () => {
    const s = stateWithDayJob();
    s.combo = 2;
    const idx = getDayJobIndex(s);
    startHack(s, idx);
    assert.equal(s.combo, 2);
  });

  it('non incrementa detection', () => {
    const s = stateWithDayJob();
    const idx = getDayJobIndex(s);
    startHack(s, idx);
    assert.equal(s.detection, 0);
  });

  it('non funziona senza azioni', () => {
    const s = stateWithDayJob();
    s.actionsLeft = 0;
    const idx = getDayJobIndex(s);
    const moneyBefore = s.money;
    startHack(s, idx);
    assert.equal(s.money, moneyBefore);
  });

  it('è ripetibile nello stesso giorno', () => {
    const s = stateWithDayJob();
    const idx = getDayJobIndex(s);
    startHack(s, idx);
    startHack(s, idx);
    assert.equal(s.actionsLeft, 1);
    assert.equal(s.money, getConfig().dayJob.reward * 2);
  });

  it('incrementa stats.hacked e stats.earned', () => {
    const s = stateWithDayJob();
    s.actionsLeft = 1;
    const idx = getDayJobIndex(s);
    startHack(s, idx);
    assert.equal(s.stats.hacked, 1);
    assert.equal(s.stats.earned, getConfig().dayJob.reward);
  });
});
