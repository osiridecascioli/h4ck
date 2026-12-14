import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  spawnSymbol, spawnSequence, checkKey, checkButton,
  flushLogLine, seedLog,
} from '../src/v2/rhythm.js';
import {
  createStateV2, RHYTHM_SYMBOLS, KEY_MAP, COOLDOWN_MS,
} from '../src/v2/state.js';
import { getJobType, buildJobPool } from '../src/v2/jobs.js';

/** Create a hacking-ready state with a mail_t1 job. */
function hackState() {
  const s = createStateV2();
  s.phase = 'hacking';
  const mailT1 = getJobType('mail_t1');
  s.job = { type: mailT1, name: 'MAIL_SERVER_01' };
  s.jobPool = [mailT1];
  return s;
}

describe('spawnSymbol (legacy alias)', () => {
  it('imposta un simbolo valido', () => {
    const s = hackState();
    spawnSymbol(s);
    assert.ok(RHYTHM_SYMBOLS.includes(s.currentSymbol));
  });

  it('cambia simbolo (non ripete il precedente)', () => {
    const s = hackState();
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
  it('mail_t1 → sequenza di 1 simbolo', () => {
    const s = hackState();
    spawnSequence(s);
    assert.equal(s.sequence.length, 1);
    assert.equal(s.seqIndex, 0);
    assert.equal(s.currentSymbol, s.sequence[0]);
  });

  it('mail_t2 → sequenza di 2 simboli', () => {
    const s = hackState();
    s.job.type = getJobType('mail_t2');
    spawnSequence(s);
    assert.equal(s.sequence.length, 2);
    assert.equal(s.seqIndex, 0);
    assert.ok(RHYTHM_SYMBOLS.includes(s.sequence[1]));
  });

  it('dns_4 → sequenza di 4 simboli', () => {
    const s = hackState();
    s.job.type = getJobType('dns_4');
    spawnSequence(s);
    assert.equal(s.sequence.length, 4);
  });

  it('decoder non riduce la sequenza — dim 1 bottone sbagliato', () => {
    const s = hackState();
    s.job.type = getJobType('mail_t2');
    s.upgrades.decoder = 1;
    spawnSequence(s);
    assert.equal(s.sequence.length, 2); // sequenza intatta
    assert.equal(s.decoderDimmed.length, 1); // 1 bottone dimmed
  });
});

describe('checkKey', () => {
  it('tasto corretto → reward dal job + flash + nuovo simbolo', () => {
    const s = hackState();
    s.currentSymbol = '#';
    s.sequence = ['#'];
    const result = checkKey(s, 'ArrowLeft');
    assert.equal(result, true);
    assert.ok(s.money >= 40 && s.money <= 60, `mail_t1 reward in range: ${s.money}`);
    assert.equal(s.dayHits, 1);
    assert.ok(s.flash);
    assert.equal(s.flash.type, 'correct');
  });

  it('2-sym job: primo tasto → step flash, no reward', () => {
    const s = hackState();
    s.job.type = getJobType('mail_t2');
    s.sequence = ['#', '@'];
    s.seqIndex = 0;
    s.currentSymbol = '#';
    const result = checkKey(s, 'ArrowLeft');
    assert.equal(result, true);
    assert.equal(s.money, 0);
    assert.equal(s.seqIndex, 1);
    assert.equal(s.currentSymbol, '@');
    assert.equal(s.flash.type, 'step');
  });

  it('2-sym job: secondo tasto → reward in range mail_t2', () => {
    const s = hackState();
    s.job.type = getJobType('mail_t2');
    s.jobPool = [getJobType('mail_t1'), getJobType('mail_t2')];
    s.sequence = ['#', '@'];
    s.seqIndex = 1;
    s.currentSymbol = '@';
    const result = checkKey(s, 'ArrowDown');
    assert.equal(result, true);
    assert.ok(s.money >= 170 && s.money <= 230, `mail_t2 reward: ${s.money}`);
    assert.equal(s.dayHits, 1);
  });

  it('VPN +20% su reward', () => {
    const s = hackState();
    s.upgrades.vpn = 1;
    s.currentSymbol = '#';
    s.sequence = ['#'];
    checkKey(s, 'ArrowLeft');
    // base 40-60 * 1.2 → 48-72
    assert.ok(s.money >= 48 && s.money <= 72, `VPN reward: ${s.money}`);
  });

  it('tasto sbagliato → cooldown + error line', () => {
    const s = hackState();
    s.currentSymbol = '#';
    s.sequence = ['#'];
    const result = checkKey(s, 'ArrowRight');
    assert.equal(result, false);
    assert.equal(s.money, 0);
    assert.equal(s.cooldown, COOLDOWN_MS);
    assert.equal(s.logQueue.length, 1);
    assert.equal(s.logQueue[0].error, true);
  });

  it('durante cooldown → input ignorato', () => {
    const s = hackState();
    s.currentSymbol = '#';
    s.sequence = ['#'];
    s.cooldown = 100;
    assert.equal(checkKey(s, 'ArrowLeft'), false);
    assert.equal(s.money, 0);
  });

  it('nessun simbolo → false', () => {
    const s = createStateV2();
    assert.equal(checkKey(s, 'ArrowLeft'), false);
  });

  it('tutti i 4 tasti funzionano col simbolo corrispondente', () => {
    for (const km of KEY_MAP) {
      const s = hackState();
      s.currentSymbol = km.symbol;
      s.sequence = [km.symbol];
      assert.equal(checkKey(s, km.key), true, `${km.key} → ${km.symbol}`);
    }
  });
});

describe('checkButton', () => {
  it('bottone corretto → reward', () => {
    const s = hackState();
    s.currentSymbol = '@';
    s.sequence = ['@'];
    const result = checkButton(s, 1);
    assert.equal(result, true);
    assert.ok(s.money > 0);
  });

  it('bottone sbagliato → cooldown', () => {
    const s = hackState();
    s.currentSymbol = '@';
    s.sequence = ['@'];
    assert.equal(checkButton(s, 0), false);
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

  it('exploitLog non supera max 24', () => {
    const s = createStateV2();
    for (let i = 0; i < 30; i++) {
      s.logQueue.push({ text: `line ${i}` });
    }
    while (s.logQueue.length > 0) flushLogLine(s);
    assert.ok(s.exploitLog.length <= 24);
  });

  it('seedLog aggiunge 3 righe iniziali', () => {
    const s = createStateV2();
    seedLog(s);
    assert.equal(s.exploitLog.length, 3);
    assert.ok(s.exploitLog[0].text.includes('initializing'));
  });

  it('checkKey manda righe alla queue, non al log diretto', () => {
    const s = hackState();
    s.currentSymbol = KEY_MAP[0].symbol;
    s.sequence = [KEY_MAP[0].symbol];
    checkKey(s, KEY_MAP[0].key);
    assert.equal(s.exploitLog.length, 0);
    assert.ok(s.logQueue.length >= 3);
  });
});

describe('earningsLog', () => {
  it('ogni hit aggiunge una riga con verb e reward', () => {
    const s = hackState();
    s.currentSymbol = '#';
    s.sequence = ['#'];
    checkKey(s, 'ArrowLeft');
    assert.equal(s.earningsLog.length, 1);
    assert.ok(s.earningsLog[0].verb);
    assert.ok(s.earningsLog[0].reward >= 40 && s.earningsLog[0].reward <= 60);
  });

  it('ogni hit inietta breaking news nel ticker', () => {
    const s = hackState();
    s.currentSymbol = '#';
    s.sequence = ['#'];
    checkKey(s, 'ArrowLeft');
    assert.ok(s.ticker.queue.length >= 1);
    const item = s.ticker.queue[0];
    assert.equal(item.breaking, true);
    assert.ok(item.text.includes('MAIL_SERVER'));
  });

  it('earningsLog cresce senza cap', () => {
    const s = hackState();
    for (let i = 0; i < 20; i++) {
      s.currentSymbol = KEY_MAP[0].symbol;
      s.sequence = [KEY_MAP[0].symbol];
      s.seqIndex = 0;
      checkKey(s, KEY_MAP[0].key);
    }
    assert.equal(s.earningsLog.length, 20);
  });
});
