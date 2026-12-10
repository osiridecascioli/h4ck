/**
 * V2 game state — incremental rhythm-hack version.
 */

/** Symbols used in rhythm-hack (terminal/hacker theme). */
export const RHYTHM_SYMBOLS = ['#', '@', '$', '%'];

/** Key mapping: arrow keys + displayed labels. */
export const KEY_MAP = [
  { symbol: '#', key: 'ArrowLeft',  label: '←' },
  { symbol: '@', key: 'ArrowDown',  label: '↓' },
  { symbol: '$', key: 'ArrowUp',    label: '↑' },
  { symbol: '%', key: 'ArrowRight', label: '→' },
];

/** Day duration in ms. */
export const DAY_DURATION_MS = 10_000;

/** Error cooldown in ms (delay after wrong input). */
export const COOLDOWN_MS = 250;

/** Reward step for random variance within a range. */
export const REWARD_STEP = 5;

/**
 * Reward ranges by sequence length. Longer = more than proportional.
 * seqLen 1: $40-$60, seqLen 2: $120-$180, seqLen 3: $300-$400.
 */
export const REWARD_TABLE = [
  null,                        // index 0 unused
  { min: 40,  max: 60 },      // 1 symbol
  { min: 120, max: 180 },     // 2 symbols
  { min: 300, max: 400 },     // 3 symbols
];

/** Legacy constants for backward compat (1-symbol range). */
export const REWARD_MIN = 40;
export const REWARD_MAX = 60;

/**
 * How many symbols per hack for a given day.
 * Day 1 → 1 symbol, Day 2+ → 2 symbols.
 * @param {number} day
 * @returns {number}
 */
export function seqLengthForDay(day) {
  return day >= 2 ? 2 : 1;
}

/**
 * Generate a random reward for a given sequence length.
 * Falls back to 1-symbol range if seqLen not in table.
 * @param {number} [seqLen=1]
 * @returns {number}
 */
export function randomReward(seqLen = 1) {
  const idx = Math.min(seqLen, REWARD_TABLE.length - 1);
  const range = REWARD_TABLE[idx] || REWARD_TABLE[1];
  const steps = (range.max - range.min) / REWARD_STEP;
  return range.min + Math.floor(Math.random() * (steps + 1)) * REWARD_STEP;
}

/** Hacker operation phrases (decorative, cycle on each hit). */
export const HACK_OPS = [
  'SCANNING PORTS...',
  'BYPASSING FIREWALL...',
  'CRACKING HASH...',
  'EXTRACTING DATA...',
  'SPOOFING CREDENTIALS...',
  'BRUTE-FORCING AUTH...',
  'INJECTING PAYLOAD...',
  'DECRYPTING STREAM...',
  'TUNNELING THROUGH PROXY...',
  'DUMPING MEMORY...',
];

/**
 * Create initial v2 game state.
 * @returns {object} Fresh state
 */
export function createStateV2() {
  return {
    phase: 'splash',    // 'splash' | 'gameplay' | 'dayEnd'
    splash: { elapsed: 0, visibleLines: 0, progress: 0, showPrompt: false },
    ticker: { queue: [], belt: [], offset: 0, lastIdx: -1 },
    mouse: null,

    // Economy
    money: 0,
    dayMoney: 0,        // earned this day
    dayHits: 0,         // correct hits this day

    // Day
    day: 1,
    dayTimer: DAY_DURATION_MS,

    // Rhythm
    currentSymbol: null,
    sequence: [],        // full symbol sequence for current hack
    seqIndex: 0,         // current position in sequence
    cooldown: 0,         // ms remaining after wrong input
    flash: null,         // { type: 'correct'|'step', timer, reward? }
    hackOp: null,        // current operation phrase

    // Job (was "target")
    job: { name: 'MAIL_SERVER_01' },

    // Exploit runner (technobabble, trickle feed)
    exploitLog: [],      // { text } — visible lines
    logQueue: [],        // { text } — waiting to appear
    logTimer: 0,         // ms until next line from queue

    // Activity log (one line per correct hit — earnings)
    earningsLog: [],     // { text } — visible lines

    // Admin
    paused: false,
    hintActive: false,

    // Buttons no longer needed (DOM handles clicks directly)
    buttons: [],
  };
}
