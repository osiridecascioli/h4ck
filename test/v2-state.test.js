import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createStateV2, RHYTHM_SYMBOLS, KEY_MAP, DAY_DURATION_MS, HIT_REWARD } from '../src/v2/state.js';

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

  it('ha un target iniziale', () => {
    const s = createStateV2();
    assert.equal(s.target.name, 'MAIL_SERVER_01');
    assert.equal(s.target.reward, HIT_REWARD);
  });

  it('buttons è un array vuoto', () => {
    const s = createStateV2();
    assert.ok(Array.isArray(s.buttons));
    assert.equal(s.buttons.length, 0);
  });
});

describe('RHYTHM_SYMBOLS', () => {
  it('contiene 4 simboli unici', () => {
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
