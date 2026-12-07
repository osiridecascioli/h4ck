import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createState, startHack } from '../src/game.js';
import { generateJobs } from '../src/systems/jobs.js';

describe('tutorial options cap', () => {
  it('giorno 1 ha max 2 opzioni', () => {
    const s = createState();
    s.day = 1;
    s.actionsLeft = 3;
    const idx = s.jobs.findIndex((j) => !j.isDayJob && !j.isFinale && j.status === 'available');
    if (idx < 0) return;
    startHack(s, idx);
    assert.ok(s.hack, 'hack should be active');
    assert.ok(s.hack.round.options.length <= 2, `expected <=2, got ${s.hack.round.options.length}`);
  });

  it('giorno 2 ha max 3 opzioni', () => {
    const s = createState();
    s.day = 2;
    s.actionsLeft = 3;
    const idx = s.jobs.findIndex((j) => !j.isDayJob && !j.isFinale && j.status === 'available');
    if (idx < 0) return;
    startHack(s, idx);
    assert.ok(s.hack);
    assert.ok(s.hack.round.options.length <= 3, `expected <=3, got ${s.hack.round.options.length}`);
  });

  it('giorno 5+ usa opzioni della variante senza cap', () => {
    const s = createState();
    s.day = 5;
    s.actionsLeft = 5;
    s.jobs = generateJobs(5, 6);
    const idx = s.jobs.findIndex((j) =>
      !j.isDayJob && !j.isFinale && j.status === 'available' && j.variant && j.variant.optionCount >= 4
    );
    if (idx < 0) return; // skip se nessun job con 4+ opzioni
    startHack(s, idx);
    assert.ok(s.hack);
    assert.equal(s.hack.round.options.length, s.jobs[idx].variant.optionCount);
  });
});
