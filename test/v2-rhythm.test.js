import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSymbol, checkKey, checkButton } from '../src/v2/rhythm.js';
import {
  createStateV2, RHYTHM_SYMBOLS, KEY_MAP,
  REWARD_MIN, REWARD_MAX,
} from '../src/v2/state.js';

describe('spawnSymbol', () => {
  it('imposta un simbolo valido', () => {
    const s = createStateV2();
    spawnSymbol(s);
    assert.ok(RHYTHM_SYMBOLS.includes(s.currentSymbol));
  });

  it('cambia simbolo (non ripete il precedente)', () => {
    const s = createStateV2();
    s.currentSymbol = '#';
    const seen = new Set();
    for (let i = 0; i < 50; i++) {
      const prev = s.currentSymbol;
      spawnSymbol(s);
      if (s.currentSymbol !== prev) seen.add(true);
    }
    assert.ok(seen.has(true), 'dovrebbe cambiare simbolo almeno una volta');
  });
});

describe('checkKey', () => {
  it('tasto corretto → reward variabile + flash + nuovo simbolo', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '#';
    const result = checkKey(s, 'ArrowLeft');
    assert.equal(result, true);
    assert.ok(s.money >= REWARD_MIN && s.money <= REWARD_MAX);
    assert.equal(s.dayMoney, s.money);
    assert.equal(s.dayHits, 1);
    assert.ok(s.flash);
    assert.equal(s.flash.type, 'correct');
    assert.ok(s.flash.reward >= REWARD_MIN);
    assert.ok(RHYTHM_SYMBOLS.includes(s.currentSymbol));
  });

  it('tasto corretto genera hackOp, hackLog e exploitLog', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '#';
    checkKey(s, 'ArrowLeft');
    assert.ok(s.hackOp, 'hackOp dovrebbe essere impostato');
    assert.equal(s.hackLog.length, 1);
    assert.ok(s.hackLog[0].text.includes('$'));
    assert.ok(s.exploitLog.length >= 1, 'exploit log dovrebbe avere entries');
  });

  it('tasto sbagliato → niente (no penalità)', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '#';
    const result = checkKey(s, 'ArrowRight');
    assert.equal(result, false);
    assert.equal(s.money, 0);
    assert.equal(s.dayHits, 0);
    assert.equal(s.currentSymbol, '#');
  });

  it('nessun simbolo → false', () => {
    const s = createStateV2();
    s.currentSymbol = null;
    assert.equal(checkKey(s, 'ArrowLeft'), false);
  });

  it('tutti i 4 tasti funzionano col simbolo corrispondente', () => {
    for (const km of KEY_MAP) {
      const s = createStateV2();
      s.phase = 'gameplay';
      s.currentSymbol = km.symbol;
      assert.equal(checkKey(s, km.key), true, `${km.key} → ${km.symbol}`);
    }
  });
});

describe('checkButton', () => {
  it('bottone corretto → reward', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '@'; // index 1 in KEY_MAP
    const result = checkButton(s, 1);
    assert.equal(result, true);
    assert.ok(s.money >= REWARD_MIN);
  });

  it('bottone sbagliato → niente', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '@';
    assert.equal(checkButton(s, 0), false);
    assert.equal(s.money, 0);
  });

  it('nessun simbolo → false', () => {
    const s = createStateV2();
    assert.equal(checkButton(s, 0), false);
  });
});

describe('hackLog', () => {
  it('accumula entries fino a max 12', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    for (let i = 0; i < 20; i++) {
      s.currentSymbol = KEY_MAP[0].symbol;
      checkKey(s, KEY_MAP[0].key);
    }
    assert.ok(s.hackLog.length <= 12, 'hackLog non deve superare 12 entries');
    assert.ok(s.exploitLog.length <= 20, 'exploitLog non deve superare 20');
    assert.equal(s.dayHits, 20);
  });
});
