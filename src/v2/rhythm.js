/**
 * Rhythm-hack logic: spawn symbols, check answers, log entries.
 */
import { RHYTHM_SYMBOLS, KEY_MAP, HACK_OPS, randomReward } from './state.js';

const MAX_HACK_LOG = 12;
const MAX_EXPLOIT_LOG = 20;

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
 * @returns {boolean} Whether it was correct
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

/** Apply a correct hit: variable reward + flash + logs + next symbol. */
function applyHit(state) {
  const reward = randomReward();
  state.money += reward;
  state.dayMoney += reward;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300, reward };

  pickHackOp(state);
  addLogEntry(state, reward);
  addExploitLines(state);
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

/** Add a log line to activity_log window. */
function addLogEntry(state, reward) {
  const target = state.target?.name || 'TARGET';
  const verbs = [
    'EXTRACTING DATA', 'CRACKING HASH', 'SPOOFING AUTH',
    'DUMPING RECORDS', 'TUNNELING PACKETS', 'INJECTING PAYLOAD',
  ];
  const verb = verbs[Math.floor(Math.random() * verbs.length)];
  const time = fakeTimestamp(state.dayHits);
  state.hackLog.push({ text: `[${time}] ${target} — ${verb}... $${reward}` });
  if (state.hackLog.length > MAX_HACK_LOG) state.hackLog.shift();
}

/** Add techno-babble lines to exploit_runner window. */
function addExploitLines(state) {
  const lines = EXPLOIT_POOL;
  const count = 1 + Math.floor(Math.random() * 3); // 1-3 lines per hit
  for (let i = 0; i < count; i++) {
    const text = lines[Math.floor(Math.random() * lines.length)];
    state.exploitLog.push({ text });
    if (state.exploitLog.length > MAX_EXPLOIT_LOG) state.exploitLog.shift();
  }
}

/** Pool of techno-babble for exploit_runner. */
const EXPLOIT_POOL = [
  '0x4A2F >> INJECT 0xDEADBEEF...',
  'PORT 443 OPEN — TLS 1.2 HANDSHAKE',
  'BRUTE md5:a1b2c3... MATCH AT 0x7F',
  'TUNNEL ESTABLISHED 10.0.0.1:8080',
  'nmap -sV -p 1-65535 192.168.1.1',
  'CVE-2024-1337 — PAYLOAD READY',
  'ssh -D 9050 proxy@darknet.onion',
  'DUMP /etc/shadow... 47 entries',
  'ARP SPOOF 192.168.1.1 -> FF:FF:FF',
  'KEYLOG BUFFER FLUSH — 2048 bytes',
  'CRACK WPA2: 847291/s... 23% done',
  'MITM ACTIVE — INTERCEPTING TLS',
  'sqlmap --dbs --batch target.com',
  'REVERSE SHELL CONNECTED :4444',
  'chmod 777 /tmp/.exploit && exec',
];

/** Generate a fake timestamp. */
function fakeTimestamp(hits) {
  const m = Math.floor(hits / 60) % 60;
  const s = hits % 60;
  return `12:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
