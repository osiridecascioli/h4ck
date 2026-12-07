/**
 * V2 game state — incremental rhythm-hack version.
 */
import { createTickerState } from '../ui/render-ticker.js';
import { createSplashState } from '../ui/render-splash.js';

/** Symbols used in rhythm-hack. */
export const RHYTHM_SYMBOLS = ['★', '■', '●', '▲'];

/** Key mapping: arrow keys + displayed labels. */
export const KEY_MAP = [
  { symbol: '★', key: 'ArrowLeft',  label: '←' },
  { symbol: '■', key: 'ArrowDown',  label: '↓' },
  { symbol: '●', key: 'ArrowUp',    label: '↑' },
  { symbol: '▲', key: 'ArrowRight', label: '→' },
];

/** Day duration in ms. */
export const DAY_DURATION_MS = 10_000;

/** Reward per correct hit. */
export const HIT_REWARD = 50;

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
    flash: null,         // { type: 'correct', timer: 0 }

    // Target
    target: { name: 'MAIL_SERVER_01', reward: HIT_REWARD },

    // Button hitboxes (set by render)
    buttons: [],
  };
}
