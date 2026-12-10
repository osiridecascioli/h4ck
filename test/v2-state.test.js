import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createStateV2, RHYTHM_SYMBOLS, KEY_MAP, DAY_DURATION_MS,
  REWARD_MIN, REWARD_MAX, REWARD_STEP, REWARD_TABLE,
  randomReward, HACK_OPS,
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

  it('ha un job iniziale (non target)', () => {
    const s = createStateV2();
    assert.equal(s.job.name, 'MAIL_SERVER_01');
    assert.equal(s.target, undefined);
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

describe('RHYTHM_SYMBOLS', () => {
  it('contiene 4 simboli unici a tema terminale', () => {
    assert.equal(RHYTHM_SYMBOLS.length, 4);
    assert.equal(new Set(RHYTHM_SYMBOLS).size, 4);
    for (const s of RHYTHM_SYMBOLS) {
      assert.ok(['#', '@', '$', '%'].includes(s));
    }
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

describe('randomReward', () => {
  it('seqLen 1: range [40, 60]', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomReward(1);
      assert.ok(r >= 40 && r <= 60, `${r} fuori range`);
    }
  });

  it('seqLen 2: range [120, 180]', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomReward(2);
      assert.ok(r >= 120 && r <= 180, `${r} fuori range`);
    }
  });

  it('seqLen 3: range [300, 400]', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomReward(3);
      assert.ok(r >= 300 && r <= 400, `${r} fuori range`);
    }
  });

  it('default (no arg) → seqLen 1 range', () => {
    for (let i = 0; i < 50; i++) {
      const r = randomReward();
      assert.ok(r >= 40 && r <= 60, `${r} fuori range`);
    }
  });

  it('è multiplo di REWARD_STEP per ogni seqLen', () => {
    for (let len = 1; len <= 3; len++) {
      for (let i = 0; i < 50; i++) {
        assert.equal(randomReward(len) % REWARD_STEP, 0);
      }
    }
  });

  it('genera valori diversi (non sempre uguale)', () => {
    const seen = new Set();
    for (let i = 0; i < 100; i++) seen.add(randomReward(1));
    assert.ok(seen.size > 1);
  });

  it('reward scala più che proporzionalmente', () => {
    const r1 = REWARD_TABLE[1];
    const r2 = REWARD_TABLE[2];
    const r3 = REWARD_TABLE[3];
    assert.ok(r2.min > 2 * r1.min, '2-sym should pay >2x 1-sym');
    assert.ok(r3.min > 3 * r1.min, '3-sym should pay >3x 1-sym');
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
