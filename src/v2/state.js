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

/** Base day duration in ms. */
export const DAY_DURATION_MS = 10_000;

/** Day duration by CPU level (ms). */
export const CPU_DURATION = [10_000, 13_000, 16_000, 20_000];

/**
 * Get day duration based on CPU upgrade level.
 * @param {number} cpuLevel
 * @returns {number} Duration in ms
 */
export function getDayDuration(cpuLevel) {
  return CPU_DURATION[cpuLevel] || DAY_DURATION_MS;
}

/** Error cooldown in ms (delay after wrong input). */
export const COOLDOWN_MS = 250;

/** Reward step for random variance within a range. */
export const REWARD_STEP = 5;

/**
 * Reward ranges by sequence length. Longer = more than proportional.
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
 * @param {number} day
 * @returns {number}
 */
export function seqLengthForDay(day) {
  return day >= 2 ? 2 : 1;
}

/**
 * Generate a random reward for a given sequence length.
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
    phase: 'splash',    // 'splash' | 'desktop' | 'hacking'
    splash: { elapsed: 0, visibleLines: 0, progress: 0, showPrompt: false },
    ticker: { queue: [], belt: [], offset: 0, lastIdx: -1 },
    mouse: null,

    // Economy
    money: 0,
    dayMoney: 0,
    dayHits: 0,

    // Day
    day: 0,              // incremented when hack starts (first hack = day 1)
    dayTimer: DAY_DURATION_MS,

    // Rhythm
    currentSymbol: null,
    sequence: [],
    seqIndex: 0,
    cooldown: 0,
    flash: null,
    hackOp: null,

    // Job (set by pickRandomJob each sequence)
    job: null,

    // Upgrades purchased
    upgrades: {
      cpu: 0,          // 0=i3(10s), 1=i5(13s), 2=i7(16s), 3=Xeon(20s)
      ram: 0,          // 0=4GB, 1=8GB, 2=16GB, 3=64GB
      webAccess: false,
      dnsAccess: false,
      cryptominer: 0,  // 0=none, 1=$50/s, 2=$150/s, 3=$400/s
      botnet: 0,       // 0=none, 1=auto-hack
      vpn: 0,          // 0=none, 1=+20%, 2=+40%
      decoder: 0,      // 0=none, 1=-1sym, 2=-2sym, 3=-3sym
      overclock: 0,    // 0=none, 1=50% faster, 2=100% faster
      rack_server: false, // endgame flag
    },

    // Logs (persist across days — not reset)
    exploitLog: [],
    logQueue: [],
    logTimer: 0,
    earningsLog: [],     // persistent across days

    // Window state: 'closed' | 'open' | 'minimized'
    windows: {
      hackSession: 'closed',
      exploitRunner: 'closed',
      activityLog: 'closed',
      shop: 'closed',
      miner: 'closed',
      jobs: 'closed',
      botnet: 'closed',
    },
    walletVisible: false,  // appears after first hack day
    walletDisplay: 0,      // shown amount (updates only at day end)
    activityClosedByUser: false,  // user manually closed activity

    // Desktop icons that unlock over time
    icons: {
      activityLog: false,  // appears after day 1
      shop: false,         // appears after day 2
      jobs: false,         // appears after day 1
      miner: false,        // appears when Cryptominer v1 is purchased
      botnet: false,       // appears when Botnet v1 is purchased
    },

    // Botnet
    botnetJobCount: 0,

    // Window z-index counter (incremented on focus/open)
    topZ: 10,

    // Admin
    paused: false,
    hintActive: false,
    buttons: [],
  };
}
