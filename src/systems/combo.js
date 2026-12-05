import { COMBO_MULTIPLIERS } from '../utils/constants.js';

/**
 * Restituisce il moltiplicatore combo per il numero di hack completati nel giorno.
 * @param {number} comboCount - Hack completati con successo nel giorno corrente
 * @returns {number}
 */
export function getComboMultiplier(comboCount) {
  if (comboCount <= 0) return 1.0;
  const idx = Math.min(comboCount - 1, COMBO_MULTIPLIERS.length - 1);
  return COMBO_MULTIPLIERS[idx];
}
