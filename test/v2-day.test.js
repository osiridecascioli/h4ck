import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startDay, updateDay, nextDay } from '../src/v2/day.js';
import { createStateV2, DAY_DURATION_MS, RHYTHM_SYMBOLS } from '../src/v2/state.js';

describe('startDay', () => {
  it('imposta phase gameplay e spawna simbolo', () => {
    const s = createStateV2();
    startDay(s);
    assert.equal(s.phase, 'gameplay');
    assert.ok(RHYTHM_SYMBOLS.includes(s.currentSymbol));
    assert.equal(s.dayTimer, DAY_DURATION_MS);
    assert.equal(s.dayMoney, 0);
    assert.equal(s.dayHits, 0);
  });

  it('resetta exploitLog (con seed), earningsLog, logQueue, e hackOp', () => {
    const s = createStateV2();
    s.exploitLog = [{ text: 'old' }];
    s.earningsLog = [{ text: 'old earnings' }];
    s.logQueue = [{ text: 'queued' }];
    s.hackOp = 'OLD OP';
    startDay(s);
    // exploitLog is reset then seeded (3 lines)
    assert.equal(s.exploitLog.length, 3);
    assert.ok(s.exploitLog[0].text.includes('initializing'));
    assert.deepEqual(s.earningsLog, []);
    assert.deepEqual(s.logQueue, []);
    assert.equal(s.logTimer, 0);
    assert.equal(s.hackOp, null);
  });

  it('imposta job (non target)', () => {
    const s = createStateV2();
    startDay(s);
    assert.equal(s.job.name, 'MAIL_SERVER_01');
  });

  it('resetta cooldown e crea sequenza', () => {
    const s = createStateV2();
    s.cooldown = 200;
    startDay(s);
    assert.equal(s.cooldown, 0);
    assert.ok(s.sequence.length >= 1);
    assert.equal(s.seqIndex, 0);
  });
});

describe('updateDay', () => {
  it('decrementa il timer', () => {
    const s = createStateV2();
    startDay(s);
    updateDay(s, 1000);
    assert.equal(s.dayTimer, DAY_DURATION_MS - 1000);
  });

  it('termina il giorno quando il timer scade', () => {
    const s = createStateV2();
    startDay(s);
    const ended = updateDay(s, DAY_DURATION_MS + 100);
    assert.equal(ended, true);
    assert.equal(s.phase, 'dayEnd');
    assert.equal(s.dayTimer, 0);
    assert.equal(s.currentSymbol, null);
    assert.deepEqual(s.sequence, []);
    assert.equal(s.seqIndex, 0);
  });

  it('non fa nulla se non in gameplay', () => {
    const s = createStateV2();
    s.phase = 'splash';
    const ended = updateDay(s, 5000);
    assert.equal(ended, false);
  });
});

describe('nextDay', () => {
  it('avanza al giorno successivo', () => {
    const s = createStateV2();
    startDay(s);
    s.phase = 'dayEnd';
    s.money = 500;
    nextDay(s);
    assert.equal(s.day, 2);
    assert.equal(s.phase, 'gameplay');
    assert.equal(s.dayTimer, DAY_DURATION_MS);
    assert.equal(s.money, 500);
    assert.equal(s.dayMoney, 0);
  });
});
