import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createStateV2, RHYTHM_SYMBOLS, KEY_MAP, DAY_DURATION_MS,
  REWARD_MIN, REWARD_MAX, REWARD_STEP, randomReward, HACK_OPS,
} from '../src/v2/state.js';

describe('createStateV2', () => {
  it('restituisce lo stato iniziale in fase splash', () => {
    const s = createStateV2();
    assert.equal(s.phase, 'splash');
    assert.equal(s.money, 0);
    assert.equal(s.day, 1);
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
  it('è nel range [40, 60]', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomReward();
      assert.ok(r >= REWARD_MIN && r <= REWARD_MAX, `${r} fuori range`);
    }
  });

  it('è multiplo di REWARD_STEP', () => {
    for (let i = 0; i < 100; i++) {
      assert.equal(randomReward() % REWARD_STEP, 0);
    }
  });

  it('genera valori diversi (non sempre uguale)', () => {
    const seen = new Set();
    for (let i = 0; i < 100; i++) seen.add(randomReward());
    assert.ok(seen.size > 1);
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
