/**
 * Rhythm-hack logic: spawn sequences, check answers, activity log.
 * Job system: sequence length and reward come from current job.
 */
import { RHYTHM_SYMBOLS, KEY_MAP, HACK_OPS, COOLDOWN_MS } from './state.js';
import { pickRandomJob, rollReward } from './jobs.js';
import { makeDynamicNews } from '../ui/ticker-news.js';
import { logHack } from './data/run-log.js';

const MAX_LOG = 24;
const AUTO_STEP_MS = 150;

/** Step flash duration (between symbols in a sequence). */
const STEP_FLASH_MS = 150;

/**
 * Active symbol pool per decoder level.
 * Higher levels remove rightmost symbols permanently.
 * v3 keeps same pool as v2 — adds glow hint instead.
 */
const ACTIVE_SYMBOLS = [
  ['#', '@', '$', '%'],  // 0 — all 4
  ['#', '@', '$'],       // 1 — % removed
  ['#', '@'],            // 2 — $ and % removed
  ['#', '@'],            // 3 — same as 2 + hint glow
];

/**
 * Button indices that are always disabled per decoder level.
 * Matches RHYTHM_SYMBOLS order: 0=#, 1=@, 2=$, 3=%
 */
const DISABLED_BUTTONS = [[], [3], [2, 3], [2, 3]];

/**
 * Get the disabled button indices for the current decoder level.
 * @param {number} decoderLevel
 * @returns {number[]}
 */
export function getDecoderDisabled(decoderLevel) {
  return DISABLED_BUTTONS[decoderLevel] || [];
}

/** Pick a random symbol from pool. */
function pickSymbol(prev, pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Spawn a new sequence of symbols for the current hack.
 * Decoder reduces the active symbol pool permanently per level.
 * @param {object} state
 */
export function spawnSequence(state) {
  const decoder = state.upgrades ? state.upgrades.decoder : 0;
  const botnetOwned = state.upgrades ? state.upgrades.botnet > 0 : false;
  const botnetActive = botnetOwned && state.windows && state.windows.botnet !== 'closed';
  const symbols = state.job ? state.job.type.symbols : 1;
  const pool = botnetActive ? RHYTHM_SYMBOLS : (ACTIVE_SYMBOLS[decoder] || RHYTHM_SYMBOLS);

  if (botnetActive) {
    const seq = [];
    let prev = state.currentSymbol;
    for (let i = 0; i < symbols; i++) {
      const sym = pickSymbol(prev, pool);
      seq.push(sym);
      prev = sym;
    }
    state.fullSequence = seq;
    state.sequence = seq;
    state.seqIndex = 0;
    state.currentSymbol = null;
    state.autoComplete = true;
    state.autoCompleteStep = 0;
    state.autoCompleteTimer = 0;
    state.decoderDimmed = [];
    return;
  }

  // Normal play: generate sequence from active pool
  const seq = [];
  let prev = state.currentSymbol;
  for (let i = 0; i < symbols; i++) {
    const sym = pickSymbol(prev, pool);
    seq.push(sym);
    prev = sym;
  }

  state.fullSequence = seq;
  state.sequence = seq;
  state.seqIndex = 0;
  state.currentSymbol = seq[0];
  state.autoComplete = false;
  state.decoderDimmed = getDecoderDisabled(decoder);
}

/** Legacy alias — still used in day.js seedLog path. */
export function spawnSymbol(state) {
  spawnSequence(state);
}

/**
 * Update auto-complete animation (botnet). Call from game loop during hacking.
 * Steps through each symbol at AUTO_STEP_MS intervals.
 * @param {object} state
 * @param {number} dt
 */
export function updateAutoComplete(state, dt) {
  if (!state.autoComplete) return;
  state.autoCompleteTimer += dt;
  if (state.autoCompleteTimer < AUTO_STEP_MS) return;
  state.autoCompleteTimer -= AUTO_STEP_MS;

  const step = state.autoCompleteStep;
  const seq = state.fullSequence;
  if (step < seq.length) {
    state.currentSymbol = seq[step];
    state.flash = { type: 'step', timer: AUTO_STEP_MS };
    state.autoCompleteStep += 1;
  } else {
    state.autoComplete = false;
    applyHit(state);
  }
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
  const msg = ERROR_LINES[Math.floor(Math.random() * ERROR_LINES.length)];
  state.logQueue.push({ text: msg, error: true });
}

/** VPN reward multipliers by level. */
const VPN_BONUS = [1.0, 1.2, 1.4];

/** Apply a completed hack: job-based reward + flash + log + next job. */
function applyHit(state) {
  const baseReward = state.job ? rollReward(state.job.type) : 50;
  const vpnLevel = state.upgrades ? state.upgrades.vpn : 0;
  const reward = Math.round(baseReward * VPN_BONUS[vpnLevel]);
  state.money += reward;
  state.dayMoney += reward;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300, reward };
  if (state.upgrades && state.upgrades.botnet > 0 && state.windows && state.windows.botnet !== 'closed') {
    state.botnetJobCount = (state.botnetJobCount || 0) + 1;
  }

  pickHackOp(state);
  addExploitLines(state);
  addEarningsLine(state, reward);
  pushTickerNews(state);
  if (state.job) logHack(state.day, state.job.type, state.job.name, true, reward);

  // Pick next job and spawn new sequence
  const prevId = state.job ? state.job.type.id : null;
  if (state.jobPool) {
    state.job = pickRandomJob(state.jobPool, prevId);
  }
  spawnSequence(state);
}

/** Push a breaking news to the ticker queue based on the current job. */
function pushTickerNews(state) {
  if (!state.job || !state.ticker) return;
  const variant = state.job.type.variant;
  const news = makeDynamicNews(variant, state.job.name, 'success');
  if (news) {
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
function addExploitLines(state) {
  const count = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    const line = TECHNO_LINES[Math.floor(Math.random() * TECHNO_LINES.length)];
    state.logQueue.push({ text: line });
  }
}

const EARNINGS_CAP = 200;

/** Add one earnings line per completed sequence (with variant icon). */
function addEarningsLine(state, reward) {
  const day = state.day || 0;
  let entry;
  if (state.upgrades && state.upgrades.botnet > 0 && state.windows && state.windows.botnet !== 'closed') {
    const variant = state.job ? state.job.type.variant : 'mail';
    const verbs = BOT_VERBS[variant] || BOT_VERBS.mail;
    const verb = verbs[Math.floor(Math.random() * verbs.length)];
    entry = { icon: '🤖', verb, reward, bot: true, day };
  } else {
    const variant = state.job ? state.job.type.variant : 'mail';
    const verbs = VARIANT_VERBS[variant] || VARIANT_VERBS.mail;
    const verb = verbs[Math.floor(Math.random() * verbs.length)];
    const icon = VARIANT_ICON[variant] || '📨';
    entry = { icon, verb, reward, day };
  }
  state.earningsLog.push(entry);
  if (state.earningsLog.length > EARNINGS_CAP) state.earningsLog.shift();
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
  state.exploitLog.push({ text: 'initializing exploit framework...' });
  state.exploitLog.push({ text: 'loading payload modules... OK' });
  state.exploitLog.push({ text: 'scanning target range...' });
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

/** Variant icons for activity log. */
const VARIANT_ICON = { mail: '📨', web: '🌐', dns: '🔗' };

/** Result verbs by variant — player associates verbs to job type. */
const VARIANT_VERBS = {
  mail: ['SPOOFING AUTH', 'EXTRACTING INBOX', 'DUMPING MAILBOX', 'CRACKING SMTP'],
  web: ['INJECTING PAYLOAD', 'DEFACING PAGE', 'EXFIL DB DUMP', 'XSS DEPLOYED'],
  dns: ['POISONING CACHE', 'HIJACKING ZONE', 'REROUTING NS', 'SPOOFING RECORDS'],
};

/** Botnet-specific verbs (auto-hack, same variants). */
const BOT_VERBS = {
  mail: ['BOT: SMTP CRACKED', 'BOT: INBOX DUMPED', 'BOT: AUTH SPOOFED'],
  web: ['BOT: PAYLOAD SENT', 'BOT: DB EXFIL OK', 'BOT: XSS FIRED'],
  dns: ['BOT: CACHE POISONED', 'BOT: NS HIJACKED', 'BOT: ZONE REROUTED'],
};

