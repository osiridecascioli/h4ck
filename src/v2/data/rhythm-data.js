/**
 * Static data for the rhythm-hack system:
 * symbols, key map, reward table, decoder pools, combo multipliers, VPN bonus.
 */
import CONFIG from './config.js';

const { combo, pipeline, vpn } = CONFIG.phase12;

/** All four rhythm symbols. */
export const RHYTHM_SYMBOLS = ['#', '@', '$', '%'];

/** Key mapping: arrow keys + displayed labels. */
export const KEY_MAP = [
  { symbol: '#', key: 'ArrowLeft',  label: '←' },
  { symbol: '@', key: 'ArrowRight', label: '→' },
  { symbol: '$', key: 'ArrowUp',    label: '↑' },
  { symbol: '%', key: 'ArrowDown',  label: '↓' },
];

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

/**
 * Active symbol pool per decoder level.
 * Higher levels remove rightmost symbols permanently.
 * v3 keeps same pool as v2 — adds glow hint instead.
 */
export const ACTIVE_SYMBOLS = [
  ['#', '@', '$', '%'],  // 0 — all 4
  ['#', '@', '$'],       // 1 — % removed
  ['#', '@'],            // 2 — $ and % removed
  ['#', '@'],            // 3 — same as 2 + hint glow
];

/**
 * Button indices that are always disabled per decoder level.
 * Matches RHYTHM_SYMBOLS order: 0=#, 1=@, 2=$, 3=%
 */
export const DISABLED_BUTTONS = [[], [3], [2, 3], [2, 3]];

/**
 * Get the disabled button indices for the current decoder level.
 * @param {number} decoderLevel
 * @returns {number[]}
 */
export function getDecoderDisabled(decoderLevel) {
  return DISABLED_BUTTONS[decoderLevel] || [];
}

/** Base combo multipliers per dayHits (uncapped). */
export const COMBO_MULT = combo.table;

/**
 * Max combo cap per Pipeline level.
 * Level 0 (no Pipeline): free x1.5 cap always.
 * Level 1 (Pipeline v1): cap x2.5.
 * Level 2 (Pipeline v2): cap x3.0.
 */
export const COMBO_CAP = pipeline.cap;

/**
 * Get combo multiplier for the current hit.
 * Base combo (x1.5) is always free. Pipeline raises the cap.
 * @param {number} dayHits - hits completed so far this day (before this hit)
 * @param {number} [pipelineLevel=0]
 * @returns {number}
 */
export function getComboMultiplier(dayHits, pipelineLevel = 0) {
  const raw = dayHits >= COMBO_MULT.length ? combo.max : COMBO_MULT[dayHits];
  const cap = COMBO_CAP[pipelineLevel] ?? COMBO_CAP[0];
  return Math.min(raw, cap);
}

/** VPN reward multipliers by level. */
export const VPN_BONUS = vpn.bonus;
