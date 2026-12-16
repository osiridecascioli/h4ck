import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createStateV2, RHYTHM_SYMBOLS, KEY_MAP, DAY_DURATION_MS,
  HACK_OPS, getDayDuration, CPU_DURATION,
  seqLengthForDay, randomReward, REWARD_STEP, REWARD_TABLE,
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
    assert.equal(s.windows.hackSession, 'closed');
    assert.equal(s.windows.exploitRunner, 'closed');
    assert.equal(s.windows.activityLog, 'closed');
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

describe('seqLengthForDay', () => {
  it('day 0 → 1', () => assert.equal(seqLengthForDay(0), 1));
  it('day 1 → 1', () => assert.equal(seqLengthForDay(1), 1));
  it('day 2 → 2', () => assert.equal(seqLengthForDay(2), 2));
  it('day 5 → 2', () => assert.equal(seqLengthForDay(5), 2));
});

describe('randomReward', () => {
  const RUNS = 200;

  it('seqLen=1 → risultato in [40, 60]', () => {
    for (let i = 0; i < RUNS; i++) {
      const r = randomReward(1);
      assert.ok(r >= 40 && r <= 60, `out of range: ${r}`);
    }
  });

  it('seqLen=2 → risultato in [120, 180]', () => {
    for (let i = 0; i < RUNS; i++) {
      const r = randomReward(2);
      assert.ok(r >= 120 && r <= 180, `out of range: ${r}`);
    }
  });

  it('seqLen=3 → risultato in [300, 400]', () => {
    for (let i = 0; i < RUNS; i++) {
      const r = randomReward(3);
      assert.ok(r >= 300 && r <= 400, `out of range: ${r}`);
    }
  });

  it('risultato sempre multiplo di REWARD_STEP', () => {
    for (let len = 1; len <= 3; len++) {
      for (let i = 0; i < RUNS; i++) {
        const r = randomReward(len);
        assert.equal(r % REWARD_STEP, 0, `${r} non è multiplo di ${REWARD_STEP}`);
      }
    }
  });

  it('senza argomenti → usa range 1-simbolo [40, 60]', () => {
    for (let i = 0; i < RUNS; i++) {
      const r = randomReward();
      assert.ok(r >= 40 && r <= 60, `out of range: ${r}`);
    }
  });

  it('seqLen oltre la tabella → usa ultima entry [300, 400]', () => {
    for (let i = 0; i < RUNS; i++) {
      const r = randomReward(99);
      assert.ok(r >= 300 && r <= 400, `out of range: ${r}`);
    }
  });
});


describe('createStateV2 — phase3', () => {
  it('ha phase3 con struttura corretta', () => {
    const s = createStateV2();
    assert.ok(s.phase3, 'phase3 deve esistere');
    assert.deepEqual(s.phase3.machines, []);
    assert.equal(s.phase3.vulns, 0);
    assert.equal(s.phase3.tickAccum, 0);
  });

  it('phase3.megacorp inizia a zero e non breached', () => {
    const { megacorp } = createStateV2().phase3;
    assert.equal(megacorp.hp, 0);
    assert.equal(megacorp.damage, 0);
    assert.equal(megacorp.breached, false);
  });
});
