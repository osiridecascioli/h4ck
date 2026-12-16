import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  spawnSymbol, spawnSequence, checkKey, checkButton, updateAutoComplete,
  getComboMultiplier,
} from '../src/v2/rhythm.js';
import { flushLogLine, seedLog } from '../src/v2/hack-log.js';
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
    const result = checkKey(s, 'ArrowRight');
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

/** Create a state ready for botnet auto-complete (single-symbol job). */
function botnetState() {
  const s = hackState();
  s.upgrades.botnet = 1;
  s.windows.botnet = 'open';
  s.autoComplete = true;
  s.autoCompleteStep = 0;
  s.autoCompleteTimer = 0;
  s.fullSequence = ['#'];
  s.sequence = ['#'];
  s.seqIndex = 0;
  s.currentSymbol = null;
  return s;
}

const AUTO_STEP_MS = 150;

describe('updateAutoComplete', () => {
  it('autoComplete=false → nessun effetto', () => {
    const s = hackState();
    s.autoComplete = false;
    s.money = 0;
    updateAutoComplete(s, 200);
    assert.equal(s.money, 0);
  });

  it('dt piccolo (<AUTO_STEP_MS) → timer si accumula, seqIndex non avanza', () => {
    const s = botnetState();
    updateAutoComplete(s, 50);
    assert.equal(s.autoCompleteTimer, 50);
    assert.equal(s.autoCompleteStep, 0);
  });

  it('timer si accumula con dt piccoli successivi (non si resetta)', () => {
    const s = botnetState();
    updateAutoComplete(s, 80);
    updateAutoComplete(s, 80);
    // 80+80=160 >= 150 → un passo avanzato
    assert.equal(s.autoCompleteStep, 1);
  });

  it('dt >= AUTO_STEP_MS → autoCompleteStep avanza e currentSymbol aggiornato', () => {
    const s = botnetState();
    updateAutoComplete(s, AUTO_STEP_MS);
    assert.equal(s.autoCompleteStep, 1);
    assert.equal(s.currentSymbol, '#');
  });

  it('a fine sequenza: job completato (money sale, dayHits=1)', () => {
    const s = botnetState();
    // Passo 1: advance step (step 0 → 1, currentSymbol impostato)
    updateAutoComplete(s, AUTO_STEP_MS);
    assert.equal(s.autoCompleteStep, 1);
    assert.equal(s.autoComplete, true);
    // Passo 2: step >= seq.length → applyHit; spawnSequence rilancia autoComplete
    updateAutoComplete(s, AUTO_STEP_MS);
    assert.ok(s.money > 0, `money dovrebbe essere > 0: ${s.money}`);
    assert.equal(s.dayHits, 1);
    // il botnet ri-spawna subito il prossimo ciclo auto
    assert.equal(s.autoComplete, true);
  });
});

describe('getComboMultiplier', () => {
  // Senza Pipeline: combo base gratis fino a x1.5
  it('senza Pipeline: dayHits=0 → x1.0', () => assert.equal(getComboMultiplier(0, 0), 1.0));
  it('senza Pipeline: dayHits=1 → x1.5', () => assert.equal(getComboMultiplier(1, 0), 1.5));
  it('senza Pipeline: dayHits=2 → x1.5 (cap free)', () => assert.equal(getComboMultiplier(2, 0), 1.5));
  it('senza Pipeline: dayHits=99 → x1.5 (cap free)', () => assert.equal(getComboMultiplier(99, 0), 1.5));
  it('default pipelineLevel=0: dayHits=1 → x1.5', () => assert.equal(getComboMultiplier(1), 1.5));
  // Pipeline v1: cap x2.5
  it('Pipeline v1: dayHits=0 → x1.0', () => assert.equal(getComboMultiplier(0, 1), 1.0));
  it('Pipeline v1: dayHits=1 → x1.5', () => assert.equal(getComboMultiplier(1, 1), 1.5));
  it('Pipeline v1: dayHits=2 → x2.0', () => assert.equal(getComboMultiplier(2, 1), 2.0));
  it('Pipeline v1: dayHits=3 → x2.5 (cap)', () => assert.equal(getComboMultiplier(3, 1), 2.5));
  it('Pipeline v1: dayHits=99 → x2.5 (cap)', () => assert.equal(getComboMultiplier(99, 1), 2.5));
  // Pipeline v2: cap x3.0
  it('Pipeline v2: dayHits=0 → x1.0', () => assert.equal(getComboMultiplier(0, 2), 1.0));
  it('Pipeline v2: dayHits=1 → x1.5', () => assert.equal(getComboMultiplier(1, 2), 1.5));
  it('Pipeline v2: dayHits=4 → x3.0', () => assert.equal(getComboMultiplier(4, 2), 3.0));
  it('Pipeline v2: dayHits=99 → x3.0 (cap)', () => assert.equal(getComboMultiplier(99, 2), 3.0));
});

describe('combo multiplier in applyHit', () => {
  /** Helper: force a specific symbol and complete one hit. */
  function doHit(s) {
    const sym = s.currentSymbol || KEY_MAP[0].symbol;
    const km = KEY_MAP.find((k) => k.symbol === sym);
    s.sequence = [sym];
    s.seqIndex = 0;
    checkKey(s, km.key);
  }

  it('senza Pipeline: dayHits=5 → combo x1.5 (cap free), reward base×1.5', () => {
    const s = hackState(); // pipeline = 0 by default
    s.dayHits = 5;
    s.currentSymbol = '#';
    doHit(s);
    assert.ok(s.money >= 60 && s.money <= 90, `no pipeline cap: ${s.money}`);
    assert.equal(s.flash.combo, 1.5);
  });

  it('senza Pipeline: primo hack → reward = base (x1.0)', () => {
    const s = hackState();
    s.dayHits = 0;
    s.currentSymbol = '#';
    doHit(s);
    assert.ok(s.money >= 40 && s.money <= 60, `primo hack no pipeline: ${s.money}`);
    assert.equal(s.flash.combo, 1.0);
  });

  it('con Pipeline v2: primo hack → reward = base (x1.0)', () => {
    const s = hackState();
    s.upgrades.pipeline = 2;
    s.dayHits = 0;
    s.currentSymbol = '#';
    doHit(s);
    assert.ok(s.money >= 40 && s.money <= 60, `primo hack: ${s.money}`);
    assert.equal(s.flash.combo, 1.0);
  });

  it('con Pipeline v2: secondo hack → reward = base × 1.5', () => {
    const s = hackState();
    s.upgrades.pipeline = 2;
    s.dayHits = 1;
    s.currentSymbol = '#';
    doHit(s);
    assert.ok(s.money >= 60 && s.money <= 90, `secondo hack: ${s.money}`);
    assert.equal(s.flash.combo, 1.5);
  });

  it('con Pipeline v2: quinto+ hack → reward = base × 3.0', () => {
    const s = hackState();
    s.upgrades.pipeline = 2;
    s.dayHits = 4;
    s.currentSymbol = '#';
    doHit(s);
    assert.ok(s.money >= 120 && s.money <= 180, `quinto hack: ${s.money}`);
    assert.equal(s.flash.combo, 3.0);
  });

  it('con Pipeline v1: cap x2.5 (dayHits=4 → x2.5)', () => {
    const s = hackState();
    s.upgrades.pipeline = 1;
    s.dayHits = 4;
    s.currentSymbol = '#';
    doHit(s);
    assert.equal(s.flash.combo, 2.5);
  });

  it('dopo reset dayHits con pipeline v2: combo torna a x1.0', () => {
    const s = hackState();
    s.upgrades.pipeline = 2;
    s.dayHits = 0;
    s.currentSymbol = '#';
    doHit(s);
    assert.equal(s.flash.combo, 1.0);
    assert.ok(s.money >= 40 && s.money <= 60, `dopo reset: ${s.money}`);
  });
});
