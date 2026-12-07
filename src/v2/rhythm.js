/**
 * Rhythm-hack logic: spawn symbols, check answers, activity log.
 */
import { RHYTHM_SYMBOLS, KEY_MAP, HACK_OPS, randomReward } from './state.js';

const MAX_LOG = 24;
const MAX_EARNINGS = 15;

/** Pick a random symbol (avoids repeating the current one). */
export function spawnSymbol(state) {
  const prev = state.currentSymbol;
  let next;
  do {
    next = RHYTHM_SYMBOLS[Math.floor(Math.random() * RHYTHM_SYMBOLS.length)];
  } while (next === prev && RHYTHM_SYMBOLS.length > 1);
  state.currentSymbol = next;
}

/**
 * Check if a key press matches the current symbol.
 * @param {object} state
 * @param {string} key - e.key from KeyboardEvent
 * @returns {boolean}
 */
export function checkKey(state, key) {
  if (!state.currentSymbol) return false;
  const entry = KEY_MAP.find((k) => k.symbol === state.currentSymbol);
  if (!entry || entry.key !== key) return false;
  applyHit(state);
  return true;
}

/**
 * Check if a button click matches the current symbol.
 * @param {object} state
 * @param {number} btnIndex - index in KEY_MAP
 * @returns {boolean}
 */
export function checkButton(state, btnIndex) {
  if (!state.currentSymbol) return false;
  const entry = KEY_MAP[btnIndex];
  if (!entry || entry.symbol !== state.currentSymbol) return false;
  applyHit(state);
  return true;
}

/** Apply a correct hit: variable reward + flash + log + next symbol. */
function applyHit(state) {
  const reward = randomReward();
  state.money += reward;
  state.dayMoney += reward;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300, reward };

  pickHackOp(state);
  addExploitLines(state, reward);
  addEarningsLine(state, reward);
  spawnSymbol(state);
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
  const time = fakeTimestamp(state.dayHits);
  const count = 3 + Math.floor(Math.random() * 2); // 3-4 lines

  for (let i = 0; i < count; i++) {
    const line = TECHNO_LINES[Math.floor(Math.random() * TECHNO_LINES.length)];
    pushLog(state, `[${time}] ${line}`);
  }
}

/** Add one earnings line per correct hit. */
function addEarningsLine(state, reward) {
  const time = fakeTimestamp(state.dayHits);
  const verb = RESULT_VERBS[Math.floor(Math.random() * RESULT_VERBS.length)];
  const pad = '.'.repeat(Math.max(1, 22 - verb.length));
  state.earningsLog.push({ text: `[${time}] ${verb}${pad} $${reward}` });
  if (state.earningsLog.length > MAX_EARNINGS) state.earningsLog.shift();
}

/** Queue a line for trickle-feed display. */
function pushLog(state, text) {
  state.logQueue.push({ text });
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

/** Seed initial exploit log lines (so the window is never empty). */
export function seedLog(state) {
  const seeds = [
    '[00:00:01] initializing exploit framework...',
    '[00:00:01] loading payload modules... OK',
    '[00:00:02] scanning target range...',
  ];
  seeds.forEach((text) => state.exploitLog.push({ text }));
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

/** Generate a fake timestamp. */
function fakeTimestamp(hits) {
  const m = Math.floor(hits / 60) % 60;
  const s = hits % 60;
  return `12:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
