/**
 * V2 game state — incremental rhythm-hack version.
 */
import { createTickerState } from '../ui/render-ticker.js';
import { createSplashState } from '../ui/render-splash.js';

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

/** Reward range per correct hit. */
export const REWARD_MIN = 40;
export const REWARD_MAX = 60;
export const REWARD_STEP = 5;

/** Generate a random reward in [40..60] step 5. */
export function randomReward() {
  const steps = (REWARD_MAX - REWARD_MIN) / REWARD_STEP;
  return REWARD_MIN + Math.floor(Math.random() * (steps + 1)) * REWARD_STEP;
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
    splash: createSplashState(),
    ticker: createTickerState(),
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
    flash: null,         // { type: 'correct', timer: 0, reward: 0 }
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

    // Button hitboxes (set by render)
    buttons: [],
  };
}
