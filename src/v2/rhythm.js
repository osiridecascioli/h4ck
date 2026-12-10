/**
 * Rhythm-hack logic: spawn sequences, check answers, activity log.
 * Day 1: 1 symbol per hack. Day 2+: 2 symbols per hack.
 */
import {
  RHYTHM_SYMBOLS, KEY_MAP, HACK_OPS,
  randomReward, seqLengthForDay, COOLDOWN_MS,
} from './state.js';
import { makeDynamicNews } from '../ui/ticker-news.js';

const MAX_LOG = 24;

/** Step flash duration (between symbols in a sequence). */
const STEP_FLASH_MS = 150;

/** Pick a random symbol (avoids repeating prev). */
function pickSymbol(prev) {
  let next;
  do {
    next = RHYTHM_SYMBOLS[Math.floor(Math.random() * RHYTHM_SYMBOLS.length)];
  } while (next === prev && RHYTHM_SYMBOLS.length > 1);
  return next;
}

/**
 * Spawn a new sequence of symbols for the current hack.
 * Sets state.sequence, state.seqIndex, state.currentSymbol.
 * @param {object} state
 */
export function spawnSequence(state) {
  const len = seqLengthForDay(state.day);
  const seq = [];
  let prev = state.currentSymbol;
  for (let i = 0; i < len; i++) {
    const sym = pickSymbol(prev);
    seq.push(sym);
    prev = sym;
  }
  state.sequence = seq;
  state.seqIndex = 0;
  state.currentSymbol = seq[0];
}

/** Legacy alias — still used in day.js seedLog path. */
export function spawnSymbol(state) {
  spawnSequence(state);
}

/**
 * Check if a key press matches the current symbol.
 * @param {object} state
 * @param {string} key - e.key from KeyboardEvent
 * @returns {boolean}
 */
export function checkKey(state, key) {
  if (!state.currentSymbol || state.cooldown > 0) return false;
  const entry = KEY_MAP.find((k) => k.symbol === state.currentSymbol);
  if (!entry || entry.key !== key) {
    applyWrongInput(state);
    return false;
  }
  applyCorrectStep(state);
  return true;
}

/**
 * Check if a button click matches the current symbol.
 * @param {object} state
 * @param {number} btnIndex - index in KEY_MAP
 * @returns {boolean}
 */
export function checkButton(state, btnIndex) {
  if (!state.currentSymbol || state.cooldown > 0) return false;
  const entry = KEY_MAP[btnIndex];
  if (!entry || entry.symbol !== state.currentSymbol) {
    applyWrongInput(state);
    return false;
  }
  applyCorrectStep(state);
  return true;
}

/** Handle a correct step in the sequence. */
function applyCorrectStep(state) {
  if (state.seqIndex < state.sequence.length - 1) {
    // Mid-sequence: brief step flash, advance to next symbol
    state.flash = { type: 'step', timer: STEP_FLASH_MS };
    state.seqIndex += 1;
    state.currentSymbol = state.sequence[state.seqIndex];
  } else {
    // Sequence complete: full reward
    applyHit(state);
  }
}

/** Error messages for the exploit log (shown on wrong input). */
const ERROR_LINES = [
  '⚠ ACCESS DENIED — invalid key sequence',
  '⚠ AUTHENTICATION FAILED — retrying...',
  '⚠ HANDSHAKE REJECTED — wrong cipher',
  '⚠ PACKET DROPPED — checksum mismatch',
  '⚠ CONNECTION RESET — invalid protocol',
];

/** Apply wrong input: start cooldown + error line in exploit log. */
function applyWrongInput(state) {
  state.cooldown = COOLDOWN_MS;
  advanceClock(state);
  const time = formatClock(state.hackClock);
  const msg = ERROR_LINES[Math.floor(Math.random() * ERROR_LINES.length)];
  state.logQueue.push({ text: `[${time}] ${msg}`, error: true });
}

/** Apply a completed hack: variable reward + flash + log + next. */
function applyHit(state) {
  const reward = randomReward(state.sequence.length);
  state.money += reward;
  state.dayMoney += reward;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300, reward };

  pickHackOp(state);
  addExploitLines(state, reward);
  addEarningsLine(state, reward);
  pushTickerNews(state);
  spawnSequence(state);
}

/** Push a breaking news to the ticker queue based on the current job. */
function pushTickerNews(state) {
  const news = makeDynamicNews('mail', state.job.name, 'success');
  if (news && state.ticker) {
    state.ticker.queue.push({ text: news, breaking: true });
  }
}

/** Pick a random operation phrase (avoid repeating). */
function pickHackOp(state) {
  const prev = state.hackOp;
  let next;
  do {
    next = HACK_OPS[Math.floor(Math.random() * HACK_OPS.length)];
  } while (next === prev && HACK_OPS.length > 1);
  state.hackOp = next;
}

/** Add 3-4 exploit runner lines per hack (techno-babble). */
function addExploitLines(state, _reward) {
  const count = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    advanceClock(state);
    const time = formatClock(state.hackClock);
    const line = TECHNO_LINES[Math.floor(Math.random() * TECHNO_LINES.length)];
    state.logQueue.push({ text: `[${time}] ${line}` });
  }
}

/** Add one earnings line per completed sequence. */
function addEarningsLine(state, reward) {
  const verb = RESULT_VERBS[Math.floor(Math.random() * RESULT_VERBS.length)];
  state.earningsLog.push({ verb, reward });
}

/**
 * Flush one queued line to the visible log. Called from update().
 * @param {object} state
 */
export function flushLogLine(state) {
  if (state.logQueue.length === 0) return;
  state.exploitLog.push(state.logQueue.shift());
  if (state.exploitLog.length > MAX_LOG) state.exploitLog.shift();
}

/**
 * Seed initial exploit log lines + init session clock.
 * Each hack session starts at a random time between 00:00–06:00.
 * @param {object} state
 */
export function seedLog(state) {
  // Random start time: 0–6h, random minutes and seconds
  const h = Math.floor(Math.random() * 6);
  const m = Math.floor(Math.random() * 60);
  const s = Math.floor(Math.random() * 60);
  state.hackClock = h * 3600 + m * 60 + s;

  const t0 = formatClock(state.hackClock);
  advanceClock(state);
  const t1 = formatClock(state.hackClock);
  advanceClock(state);
  const t2 = formatClock(state.hackClock);

  state.exploitLog.push({ text: `[${t0}] initializing exploit framework...` });
  state.exploitLog.push({ text: `[${t1}] loading payload modules... OK` });
  state.exploitLog.push({ text: `[${t2}] scanning target range...` });
}

/** Techno-babble lines (flavour). */
const TECHNO_LINES = [
  'nmap -sV 192.168.1.44 → 3 ports open',
  'ssh root@192.168.1.44 → ACCESS DENIED',
  'brute-force md5:a1b2c3 → CRACKED',
  'inject payload 0xDEADBEEF → SUCCESS',
  'exfil data chunk 3/7... OK',
  'tunneling via proxy 10.0.0.1:8080',
  'CVE-2024-1337 — PAYLOAD READY',
  'MITM ACTIVE — INTERCEPTING TLS',
  'ARP SPOOF 192.168.1.1 -> FF:FF:FF',
  'REVERSE SHELL CONNECTED :4444',
  'CRACK WPA2: 847291/s... done',
  'DUMP /etc/shadow... 47 entries',
  'sqlmap --dbs --batch → 3 databases',
  'PORT 443 OPEN — TLS 1.2 HANDSHAKE',
];

/** Result verbs (the final line of each hack). */
const RESULT_VERBS = [
  'EXTRACTING DATA', 'CRACKING HASH', 'SPOOFING AUTH',
  'DUMPING RECORDS', 'INJECTING PAYLOAD', 'EXFIL COMPLETE',
];

/** Format hackClock (seconds since midnight) as HH:MM:SS. */
function formatClock(totalSec) {
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Advance the hack clock by 1–3 seconds (realistic variation). */
function advanceClock(state) {
  state.hackClock += 1 + Math.floor(Math.random() * 3);
}
