import { COMBO_MULTIPLIERS } from '../utils/constants.js';

/**
 * Restituisce il moltiplicatore combo per il numero di hack completati nel giorno.
 * @param {number} comboCount - Hack completati con successo nel giorno corrente
 * @param {Set<string>} [upgrades] - Upgrade posseduti (per Overclock)
 * @returns {number}
 */
export function getComboMultiplier(comboCount, upgrades) {
  if (comboCount <= 0) return 1.0;
  const idx = Math.min(comboCount - 1, COMBO_MULTIPLIERS.length - 1);
  let mult = COMBO_MULTIPLIERS[idx];

  if (upgrades) {
    // Overclock v1: +0.5 per ogni tier
    if (upgrades.has('overclock_v1')) {
      mult += 0.5;
    }
    // Overclock v2: combo 5+ = x4.0 (prima di OC v1 bonus)
    if (upgrades.has('overclock_v2') && comboCount >= 5) {
      mult = Math.max(mult, 4.0);
    }
  }

  return mult;
}
