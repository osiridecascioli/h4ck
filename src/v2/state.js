/**
 * V2 game state — incremental rhythm-hack version.
 */
import CONFIG from './data/config.js';
import { REWARD_STEP, REWARD_TABLE } from './data/rhythm-data.js';
export { RHYTHM_SYMBOLS, KEY_MAP, REWARD_STEP, REWARD_TABLE } from './data/rhythm-data.js';

/** Day duration by CPU level (ms). */
export const CPU_DURATION = CONFIG.phase12.cpu.duration;

/** Base day duration in ms (CPU level 0). */
export const DAY_DURATION_MS = CPU_DURATION[0];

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

export { HACK_OPS } from './data/hack-ops.js';

/**
 * Create initial v2 game state.
 * @returns {object} Fresh state
 */
export function createStateV2() {
  return {
    phase: 'splash',    // 'splash'|'desktop'|'hacking'|'report'|'phase3'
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
      pipeline: 0,     // 0=no combo, 1=max x1.5, 2=max x2.5, 3=max x3.0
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
      fleet: 'closed',
      detail: 'closed',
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
    botnetIncome: 0,

    // Alert flags: flash icon if program bought but window not open
    alertMiner: false,
    alertBotnet: false,

    // Window z-index counter (incremented on focus/open)
    topZ: 10,

    // Admin
    paused: false,
    hintActive: false,
    buttons: [],

    // Phase 3 — Fleet management
    phase3: {
      machines: [],       // Array di { id, type, task } — cap: maxMachines (5)
      megacorp: {
        hp: 0,            // HP corrente (cresce con fortify ogni tick)
        damage: 0,        // Danno accumulato dagli hacker
        breached: false,  // true quando damage >= hp
      },
      vulns: 0,           // Vulnerabilità trovate dagli scanner
      tickAccum: 0,       // Accumulatore ms per tick discreto (1 tick = tickMs)
      feed: [],           // Activity feed lines (capped, newest last)
      feedTick: 0,        // Counter for round-robin machine selection
      selectedSlot: -1,   // -1 = no selection (right monitor off), >= 0 = active
      manualHacking: false, // true when manual hack terminal is open
      manualHacks: 0,       // completed sequences counter
      manualHackDmgTotal: 0, // total damage dealt manually
    },
  };
}
