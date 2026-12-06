import { getConfig } from '../config/config.js';

/**
 * Restituisce il moltiplicatore combo per il numero di hack completati nel giorno.
 * @param {number} comboCount - Hack completati con successo nel giorno corrente
 * @param {Set<string>} [upgrades] - Upgrade posseduti (per Overclock)
 * @returns {number}
 */
export function getComboMultiplier(comboCount, upgrades) {
  if (comboCount <= 0) return 1.0;
  const cfg = getConfig().combo;
  const mults = cfg.multipliers;
  const idx = Math.min(comboCount - 1, mults.length - 1);
  let mult = mults[idx];

  if (upgrades) {
    if (upgrades.has('overclock_v1')) {
      mult += cfg.overclockV1Bonus;
    }
    if (upgrades.has('overclock_v2') && comboCount >= cfg.overclockV2Threshold) {
      mult = Math.max(mult, cfg.overclockV2Cap);
    }
  }

  return mult;
}
