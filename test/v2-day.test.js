import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startHack, updateDay, endHack } from '../src/v2/day.js';
import { createStateV2, DAY_DURATION_MS, RHYTHM_SYMBOLS } from '../src/v2/state.js';

describe('startHack', () => {
  it('imposta phase hacking, incrementa day, spawna simbolo', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    assert.equal(s.phase, 'hacking');
    assert.equal(s.day, 1);
    assert.ok(RHYTHM_SYMBOLS.includes(s.currentSymbol));
    assert.equal(s.dayTimer, DAY_DURATION_MS);
    assert.equal(s.dayMoney, 0);
    assert.equal(s.dayHits, 0);
  });

  it('resetta exploitLog (con seed), logQueue, e hackOp', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    s.exploitLog = [{ text: 'old' }];
    s.logQueue = [{ text: 'queued' }];
    s.hackOp = 'OLD OP';
    startHack(s);
    // exploitLog is reset then seeded (3 lines)
    assert.equal(s.exploitLog.length, 3);
    assert.ok(s.exploitLog[0].text.includes('initializing'));
    assert.deepEqual(s.logQueue, []);
    assert.equal(s.logTimer, 0);
    assert.equal(s.hackOp, null);
  });

  it('NON resetta earningsLog (è persistente)', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    s.earningsLog = [{ verb: 'OLD', reward: 50 }];
    startHack(s);
    assert.ok(s.earningsLog.length >= 1);
  });

  it('apre le finestre hack, exploit, activity', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    assert.equal(s.windows.hackSession, true);
    assert.equal(s.windows.exploitRunner, true);
    assert.equal(s.windows.activityLog, true);
  });

  it('resetta cooldown e crea sequenza', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    s.cooldown = 200;
    startHack(s);
    assert.equal(s.cooldown, 0);
    assert.ok(s.sequence.length >= 1);
    assert.equal(s.seqIndex, 0);
  });

  it('incrementa day ad ogni chiamata', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    assert.equal(s.day, 1);
    s.phase = 'desktop';
    startHack(s);
    assert.equal(s.day, 2);
  });
});

describe('updateDay', () => {
  it('decrementa il timer', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    updateDay(s, 1000);
    assert.equal(s.dayTimer, DAY_DURATION_MS - 1000);
  });

  it('termina il hack quando il timer scade', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    const ended = updateDay(s, DAY_DURATION_MS + 100);
    assert.equal(ended, true);
    assert.equal(s.phase, 'desktop');
    assert.equal(s.dayTimer, 0);
    assert.equal(s.currentSymbol, null);
    assert.deepEqual(s.sequence, []);
    assert.equal(s.seqIndex, 0);
  });

  it('non fa nulla se non in hacking', () => {
    const s = createStateV2();
    s.phase = 'splash';
    const ended = updateDay(s, 5000);
    assert.equal(ended, false);
  });
});

describe('endHack', () => {
  it('chiude hack e exploit, tiene activity aperta', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    endHack(s);
    assert.equal(s.windows.hackSession, false);
    assert.equal(s.windows.exploitRunner, false);
    assert.equal(s.windows.activityLog, true);
  });

  it('mostra wallet e sblocca icona activity', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    endHack(s);
    assert.equal(s.walletVisible, true);
    assert.equal(s.icons.activityLog, true);
  });

  it('sblocca icona shop dopo day 2', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s); // day 1
    endHack(s);
    assert.equal(s.icons.shop, false);

    startHack(s); // day 2
    endHack(s);
    assert.equal(s.icons.shop, true);
  });

  it('aggiunge summary lines a earningsLog', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    s.dayMoney = 520;
    endHack(s);
    const last2 = s.earningsLog.slice(-2);
    assert.equal(last2[0].summary, true);
    assert.ok(last2[0].text.includes('─'));
    assert.equal(last2[1].summary, true);
    assert.ok(last2[1].text.includes('DAY 1 TOTAL: $520'));
  });

  it('torna alla fase desktop', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    startHack(s);
    endHack(s);
    assert.equal(s.phase, 'desktop');
  });
});
