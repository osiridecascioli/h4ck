import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  spawnSymbol, spawnSequence, checkKey, checkButton,
  flushLogLine, seedLog,
} from '../src/v2/rhythm.js';
import {
  createStateV2, RHYTHM_SYMBOLS, KEY_MAP,
  REWARD_MIN, REWARD_MAX, COOLDOWN_MS, seqLengthForDay,
} from '../src/v2/state.js';

describe('spawnSymbol (legacy alias)', () => {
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

describe('spawnSequence', () => {
  it('day 1 → sequenza di 1 simbolo', () => {
    const s = createStateV2();
    s.day = 1;
    spawnSequence(s);
    assert.equal(s.sequence.length, 1);
    assert.equal(s.seqIndex, 0);
    assert.equal(s.currentSymbol, s.sequence[0]);
  });

  it('day 2 → sequenza di 2 simboli', () => {
    const s = createStateV2();
    s.day = 2;
    spawnSequence(s);
    assert.equal(s.sequence.length, 2);
    assert.equal(s.seqIndex, 0);
    assert.equal(s.currentSymbol, s.sequence[0]);
    assert.ok(RHYTHM_SYMBOLS.includes(s.sequence[1]));
  });
});

describe('seqLengthForDay', () => {
  it('day 1 → 1', () => assert.equal(seqLengthForDay(1), 1));
  it('day 2 → 2', () => assert.equal(seqLengthForDay(2), 2));
  it('day 5 → 2', () => assert.equal(seqLengthForDay(5), 2));
});

describe('checkKey', () => {
  it('tasto corretto day 1 → reward + flash + nuovo simbolo', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.day = 1;
    spawnSequence(s);
    s.currentSymbol = '#';
    s.sequence = ['#'];
    const result = checkKey(s, 'ArrowLeft');
    assert.equal(result, true);
    assert.ok(s.money >= REWARD_MIN && s.money <= REWARD_MAX);
    assert.equal(s.dayHits, 1);
    assert.ok(s.flash);
    assert.equal(s.flash.type, 'correct');
  });

  it('day 2: primo tasto corretto → step flash, no reward', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.day = 2;
    s.sequence = ['#', '@'];
    s.seqIndex = 0;
    s.currentSymbol = '#';
    const result = checkKey(s, 'ArrowLeft');
    assert.equal(result, true);
    assert.equal(s.money, 0, 'no reward yet');
    assert.equal(s.dayHits, 0, 'no hit counted yet');
    assert.equal(s.seqIndex, 1);
    assert.equal(s.currentSymbol, '@');
    assert.ok(s.flash);
    assert.equal(s.flash.type, 'step');
  });

  it('day 2: secondo tasto corretto → reward scaled (120-180)', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.day = 2;
    s.sequence = ['#', '@'];
    s.seqIndex = 1;
    s.currentSymbol = '@';
    const result = checkKey(s, 'ArrowDown');
    assert.equal(result, true);
    assert.ok(s.money >= 120 && s.money <= 180,
      `expected 120-180, got ${s.money}`);
    assert.equal(s.dayHits, 1);
    assert.equal(s.flash.type, 'correct');
  });

  it('tasto sbagliato → cooldown + error line in logQueue', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.currentSymbol = '#';
    s.sequence = ['#'];
    const result = checkKey(s, 'ArrowRight');
    assert.equal(result, false);
    assert.equal(s.money, 0);
    assert.equal(s.cooldown, COOLDOWN_MS);
    assert.equal(s.currentSymbol, '#', 'symbol unchanged');
    assert.equal(s.logQueue.length, 1, 'one error line queued');
    assert.equal(s.logQueue[0].error, true, 'flagged as error');
    assert.ok(s.logQueue[0].text.includes('⚠'));
  });

  it('durante cooldown → input ignorato', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.currentSymbol = '#';
    s.sequence = ['#'];
    s.cooldown = 100;
    assert.equal(checkKey(s, 'ArrowLeft'), false);
    assert.equal(s.money, 0);
  });

  it('nessun simbolo → false', () => {
    const s = createStateV2();
    s.currentSymbol = null;
    assert.equal(checkKey(s, 'ArrowLeft'), false);
  });

  it('tutti i 4 tasti funzionano col simbolo corrispondente', () => {
    for (const km of KEY_MAP) {
      const s = createStateV2();
      s.phase = 'hacking';
      s.currentSymbol = km.symbol;
      s.sequence = [km.symbol];
      assert.equal(checkKey(s, km.key), true, `${km.key} → ${km.symbol}`);
    }
  });
});

describe('checkButton', () => {
  it('bottone corretto → reward', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.currentSymbol = '@';
    s.sequence = ['@'];
    const result = checkButton(s, 1);
    assert.equal(result, true);
    assert.ok(s.money >= REWARD_MIN);
  });

  it('bottone sbagliato → cooldown', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.currentSymbol = '@';
    s.sequence = ['@'];
    assert.equal(checkButton(s, 0), false);
    assert.equal(s.money, 0);
    assert.equal(s.cooldown, COOLDOWN_MS);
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
    s.phase = 'hacking';
    s.currentSymbol = KEY_MAP[0].symbol;
    s.sequence = [KEY_MAP[0].symbol];
    checkKey(s, KEY_MAP[0].key);
    assert.equal(s.exploitLog.length, 0);
    assert.ok(s.logQueue.length >= 3);
  });
});

describe('earningsLog', () => {
  it('ogni hit aggiunge una riga con verb e reward', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.currentSymbol = '#';
    s.sequence = ['#'];
    checkKey(s, 'ArrowLeft');
    assert.equal(s.earningsLog.length, 1);
    assert.ok(s.earningsLog[0].verb, 'manca verb');
    assert.ok(s.earningsLog[0].reward > 0, 'reward deve essere > 0');
  });

  it('ogni hit inietta breaking news nel ticker', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    s.currentSymbol = '#';
    s.sequence = ['#'];
    checkKey(s, 'ArrowLeft');
    assert.ok(s.ticker.queue.length >= 1, 'ticker queue vuota');
    const item = s.ticker.queue[0];
    assert.equal(item.breaking, true);
    assert.ok(item.text.includes('MAIL_SERVER_01'));
  });

  it('earningsLog cresce senza cap (persistente tra giorni)', () => {
    const s = createStateV2();
    s.phase = 'hacking';
    for (let i = 0; i < 20; i++) {
      s.currentSymbol = KEY_MAP[0].symbol;
      s.sequence = [KEY_MAP[0].symbol];
      s.seqIndex = 0;
      checkKey(s, KEY_MAP[0].key);
    }
    assert.equal(s.earningsLog.length, 20);
  });
});
