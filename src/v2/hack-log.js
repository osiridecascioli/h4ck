/**
 * Hack session log: exploit lines, earnings, ticker news, error messages.
 * Flavour text and activity-log helpers extracted from rhythm.js.
 */
import { HACK_OPS } from './data/hack-ops.js';
import { COOLDOWN_MS } from './state.js';
import { makeDynamicNews } from '../ui/ticker-news.js';

const MAX_LOG = 24;
const EARNINGS_CAP = 200;

/** Error messages for the exploit log (shown on wrong input). */
const ERROR_LINES = [
  '⚠ ACCESS DENIED — invalid key sequence',
  '⚠ AUTHENTICATION FAILED — retrying...',
  '⚠ HANDSHAKE REJECTED — wrong cipher',
  '⚠ PACKET DROPPED — checksum mismatch',
  '⚠ CONNECTION RESET — invalid protocol',
];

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

/** Apply wrong input: start cooldown + error line in exploit log. */
export function applyWrongInput(state) {
  state.cooldown = COOLDOWN_MS;
  const msg = ERROR_LINES[Math.floor(Math.random() * ERROR_LINES.length)];
  state.logQueue.push({ text: msg, error: true });
}

/** Push a breaking news to the ticker queue based on the current job. */
export function pushTickerNews(state) {
  if (!state.job || !state.ticker) return;
  const variant = state.job.type.variant;
  const news = makeDynamicNews(variant, state.job.name, 'success');
  if (news) {
    state.ticker.queue.push({ text: news, breaking: true });
  }
}

/** Pick a random operation phrase (avoid repeating). */
export function pickHackOp(state) {
  const prev = state.hackOp;
  let next;
  do {
    next = HACK_OPS[Math.floor(Math.random() * HACK_OPS.length)];
  } while (next === prev && HACK_OPS.length > 1);
  state.hackOp = next;
}

/** Add 3-4 exploit runner lines per hack (techno-babble). */
export function addExploitLines(state) {
  const count = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    const line = TECHNO_LINES[Math.floor(Math.random() * TECHNO_LINES.length)];
    state.logQueue.push({ text: line });
  }
}

/**
 * Add one earnings line per completed sequence (with variant icon).
 * @param {object} state
 * @param {number} reward
 * @param {number} [combo=1.0]
 */
export function addEarningsLine(state, reward, combo = 1.0) {
  const day = state.day || 0;
  const comboSuffix = combo > 1.0 ? ` (x${combo})` : '';
  let entry;
  if (state.upgrades && state.upgrades.botnet > 0 && state.windows && state.windows.botnet !== 'closed') {
    const variant = state.job ? state.job.type.variant : 'mail';
    const verbs = BOT_VERBS[variant] || BOT_VERBS.mail;
    const verb = verbs[Math.floor(Math.random() * verbs.length)];
    entry = { icon: '🤖', verb, reward, combo, comboSuffix, bot: true, day };
  } else {
    const variant = state.job ? state.job.type.variant : 'mail';
    const verbs = VARIANT_VERBS[variant] || VARIANT_VERBS.mail;
    const verb = verbs[Math.floor(Math.random() * verbs.length)];
    const icon = VARIANT_ICON[variant] || '📨';
    entry = { icon, verb, reward, combo, comboSuffix, day };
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
 * Seed initial exploit log lines for a hack session.
 * @param {object} state
 */
export function seedLog(state) {
  state.exploitLog.push({ text: 'initializing exploit framework...' });
  state.exploitLog.push({ text: 'loading payload modules... OK' });
  state.exploitLog.push({ text: 'scanning target range...' });
}
