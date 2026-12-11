import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getMacroInterval, updateMacro, resetMacro } from '../src/v2/macro.js';
import { createStateV2 } from '../src/v2/state.js';
import { getJobType } from '../src/v2/jobs.js';

function hackState(macroLevel = 0) {
  const s = createStateV2();
  s.phase = 'hacking';
  s.upgrades.macro = macroLevel;
  const mailT1 = getJobType('mail_t1');
  s.job = { type: mailT1, name: 'MAIL_SERVER_01' };
  s.jobPool = [mailT1];
  s.currentSymbol = '#';
  s.sequence = ['#'];
  s.seqIndex = 0;
  // Add required earningsLog + ticker for rhythm side effects
  s.earningsLog = [];
  s.ticker = { queue: [], belt: [], offset: 0, lastIdx: -1 };
  return s;
}

describe('getMacroInterval', () => {
  it('level 0 → 0 (disabled)', () => {
    assert.equal(getMacroInterval(0, 0), 0);
  });

  it('level 1 → 3000ms base', () => {
    assert.equal(getMacroInterval(1, 0), 3000);
  });

  it('level 2 → 2000ms base', () => {
    assert.equal(getMacroInterval(2, 0), 2000);
  });

  it('level 3 → 1000ms base', () => {
    assert.equal(getMacroInterval(3, 0), 1000);
  });

  it('overclock v1 halves interval (1.5x speed)', () => {
    assert.equal(getMacroInterval(1, 1), 2000);
    assert.equal(getMacroInterval(2, 1), 1333);
  });

  it('overclock v2 doubles speed', () => {
    assert.equal(getMacroInterval(1, 2), 1500);
    assert.equal(getMacroInterval(3, 2), 500);
  });
});

describe('updateMacro', () => {
  it('no macro → does nothing', () => {
    const s = hackState(0);
    updateMacro(s, 5000);
    assert.equal(s.dayHits, 0);
  });

  it('fires after interval elapses', () => {
    const s = hackState(1);
    updateMacro(s, 2999);
    assert.equal(s.dayHits, 0);
    updateMacro(s, 2); // total 3001
    assert.equal(s.dayHits, 1);
  });

  it('sets macroPressIdx on fire', () => {
    const s = hackState(1);
    updateMacro(s, 3001);
    assert.ok(s.macroPressIdx >= 0);
  });

  it('no currentSymbol → timer resets', () => {
    const s = hackState(1);
    s.currentSymbol = null;
    updateMacro(s, 5000);
    assert.equal(s.macroTimer, 0);
  });
});

describe('resetMacro', () => {
  it('resets timer and press index', () => {
    const s = hackState(1);
    s.macroTimer = 1500;
    s.macroPressIdx = 2;
    resetMacro(s);
    assert.equal(s.macroTimer, 0);
    assert.equal(s.macroPressIdx, -1);
  });
});
