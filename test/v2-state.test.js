import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createStateV2, RHYTHM_SYMBOLS, KEY_MAP, DAY_DURATION_MS,
  HACK_OPS, getDayDuration, CPU_DURATION,
} from '../src/v2/state.js';

describe('createStateV2', () => {
  it('restituisce lo stato iniziale in fase splash', () => {
    const s = createStateV2();
    assert.equal(s.phase, 'splash');
    assert.equal(s.money, 0);
    assert.equal(s.day, 0);
    assert.equal(s.dayTimer, DAY_DURATION_MS);
    assert.equal(s.currentSymbol, null);
    assert.equal(s.dayMoney, 0);
    assert.equal(s.dayHits, 0);
  });

  it('ha ticker e splash', () => {
    const s = createStateV2();
    assert.ok(s.ticker);
    assert.ok(s.splash);
    assert.equal(s.splash.elapsed, 0);
  });

  it('job iniziale è null (impostato da startHack)', () => {
    const s = createStateV2();
    assert.equal(s.job, null);
  });

  it('ha upgrades con valori iniziali', () => {
    const s = createStateV2();
    assert.equal(s.upgrades.cpu, 0);
    assert.equal(s.upgrades.ram, 0);
    assert.equal(s.upgrades.webAccess, false);
    assert.equal(s.upgrades.dnsAccess, false);
    assert.equal(s.upgrades.macro, 0);
    assert.equal(s.upgrades.vpn, 0);
    assert.equal(s.upgrades.decoder, 0);
  });

  it('ha exploitLog, earningsLog, logQueue vuoti, admin disabilitato', () => {
    const s = createStateV2();
    assert.deepEqual(s.exploitLog, []);
    assert.deepEqual(s.earningsLog, []);
    assert.deepEqual(s.logQueue, []);
    assert.equal(s.logTimer, 0);
    assert.equal(s.paused, false);
    assert.equal(s.hintActive, false);
  });

  it('ha windows tutte chiuse e icone nascoste', () => {
    const s = createStateV2();
    assert.equal(s.windows.hackSession, false);
    assert.equal(s.windows.exploitRunner, false);
    assert.equal(s.windows.activityLog, false);
    assert.equal(s.walletVisible, false);
    assert.equal(s.icons.activityLog, false);
    assert.equal(s.icons.shop, false);
  });
});

describe('getDayDuration', () => {
  it('CPU 0 (i3) → 10s', () => assert.equal(getDayDuration(0), 10_000));
  it('CPU 1 (i5) → 13s', () => assert.equal(getDayDuration(1), 13_000));
  it('CPU 2 (i7) → 16s', () => assert.equal(getDayDuration(2), 16_000));
  it('CPU 3 (Xeon) → 20s', () => assert.equal(getDayDuration(3), 20_000));
  it('4 livelli definiti', () => assert.equal(CPU_DURATION.length, 4));
});

describe('RHYTHM_SYMBOLS', () => {
  it('contiene 4 simboli unici a tema terminale', () => {
    assert.equal(RHYTHM_SYMBOLS.length, 4);
    assert.equal(new Set(RHYTHM_SYMBOLS).size, 4);
  });
});

describe('KEY_MAP', () => {
  it('contiene 4 mapping con symbol, key, label', () => {
    assert.equal(KEY_MAP.length, 4);
    for (const km of KEY_MAP) {
      assert.ok(km.symbol);
      assert.ok(km.key);
      assert.ok(km.label);
    }
  });

  it('ogni simbolo è in RHYTHM_SYMBOLS', () => {
    for (const km of KEY_MAP) {
      assert.ok(RHYTHM_SYMBOLS.includes(km.symbol));
    }
  });
});

describe('HACK_OPS', () => {
  it('contiene almeno 5 frasi', () => {
    assert.ok(HACK_OPS.length >= 5);
  });

  it('ogni frase finisce con ...', () => {
    for (const op of HACK_OPS) {
      assert.ok(op.endsWith('...'), `"${op}" non finisce con ...`);
    }
  });
});
