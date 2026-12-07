import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSymbol, checkKey, checkButton, flushLogLine, seedLog } from '../src/v2/rhythm.js';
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
    assert.ok(seen.has(true));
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

  it('tasto corretto genera hackOp e 3-4 queued log entries', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '#';
    checkKey(s, 'ArrowLeft');
    assert.ok(s.hackOp);
    // Lines go to logQueue (trickle feed), not directly to activityLog
    assert.ok(s.logQueue.length >= 3 && s.logQueue.length <= 4,
      `expected 3-4 queued entries, got ${s.logQueue.length}`);
  });

  it('tasto corretto genera una riga earnings', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '#';
    checkKey(s, 'ArrowLeft');
    assert.equal(s.earningsLog.length, 1);
    assert.ok(s.earningsLog[0].text.includes('$'));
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

describe('exploitLog trickle feed', () => {
  it('flushLogLine muove una riga da logQueue a exploitLog', () => {
    const s = createStateV2();
    s.logQueue.push({ text: 'line 1' }, { text: 'line 2' });
    flushLogLine(s);
    assert.equal(s.exploitLog.length, 1);
    assert.equal(s.exploitLog[0].text, 'line 1');
    assert.equal(s.logQueue.length, 1);
  });

  it('exploitLog non supera max 24 dopo flush ripetuti', () => {
    const s = createStateV2();
    for (let i = 0; i < 30; i++) {
      s.logQueue.push({ text: `line ${i}` });
    }
    while (s.logQueue.length > 0) flushLogLine(s);
    assert.ok(s.exploitLog.length <= 24, `log: ${s.exploitLog.length}`);
  });

  it('seedLog aggiunge 3 righe iniziali a exploitLog', () => {
    const s = createStateV2();
    seedLog(s);
    assert.equal(s.exploitLog.length, 3);
    assert.ok(s.exploitLog[0].text.includes('initializing'));
  });

  it('checkKey manda le righe alla queue, non al log diretto', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = KEY_MAP[0].symbol;
    checkKey(s, KEY_MAP[0].key);
    assert.equal(s.exploitLog.length, 0);
    assert.ok(s.logQueue.length >= 3);
  });
});

describe('earningsLog', () => {
  it('ogni hit aggiunge una riga con il reward', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    s.currentSymbol = '#';
    checkKey(s, 'ArrowLeft');
    assert.equal(s.earningsLog.length, 1);
    assert.ok(s.earningsLog[0].text.match(/\$\d+/));
  });

  it('earningsLog non supera max 15', () => {
    const s = createStateV2();
    s.phase = 'gameplay';
    for (let i = 0; i < 20; i++) {
      s.currentSymbol = KEY_MAP[0].symbol;
      checkKey(s, KEY_MAP[0].key);
    }
    assert.ok(s.earningsLog.length <= 15, `earnings: ${s.earningsLog.length}`);
  });
});
