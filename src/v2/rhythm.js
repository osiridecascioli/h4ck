/**
 * Rhythm-hack logic: spawn symbols, check answers, log entries.
 */
import { RHYTHM_SYMBOLS, KEY_MAP, HACK_OPS, randomReward } from './state.js';

const MAX_LOG = 8;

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

/** Apply a correct hit: variable reward + flash + log + next symbol. */
function applyHit(state) {
  const reward = randomReward();
  state.money += reward;
  state.dayMoney += reward;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300, reward };

  // Pick random hack operation phrase
  pickHackOp(state);

  // Add log entry
  addLogEntry(state, reward);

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

/** Add a log line (tail -f style). */
function addLogEntry(state, reward) {
  const verbs = [
    'SPOOFING CREDENTIALS', 'BRUTE-FORCING PORT 443',
    'INJECTING PAYLOAD', 'CRACKING HASH',
    'DECRYPTING STREAM', 'TUNNELING PACKETS',
    'DUMPING DATABASE', 'EXTRACTING KEYS',
  ];
  const verb = verbs[Math.floor(Math.random() * verbs.length)];
  const time = fakeTimestamp(state.dayHits);
  state.hackLog.push({ text: `[${time}] ${verb}... $${reward}`, time });
  if (state.hackLog.length > MAX_LOG) state.hackLog.shift();
}

/** Generate a fake timestamp based on hit count. */
function fakeTimestamp(hits) {
  const h = 12;
  const m = Math.floor(hits / 60) % 60;
  const s = hits % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
