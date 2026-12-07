import { getConfig } from '../config/config.js';

/**
 * Restituisce il moltiplicatore combo per il numero di hack completati nel giorno.
 * OC v1 e OC v2 aggiungono ciascuno +0.5 (cumulativi).
 * @param {number} comboCount - Hack completati con successo nel giorno corrente
 * @param {Set<string>} [upgrades] - Upgrade posseduti (per Overclock)
 * @returns {number}
 */
export function getComboMultiplier(comboCount, upgrades) {
  if (comboCount <= 0) return 1.0;
  const cfg = getConfig();
  const mults = cfg.combo.multipliers;
  const idx = Math.min(comboCount - 1, mults.length - 1);
  let mult = mults[idx];

  if (upgrades) {
    const u = cfg.upgrades;
    if (upgrades.has('overclock_v1')) mult += u.overclock_v1.comboBonus;
    if (upgrades.has('overclock_v2')) mult += u.overclock_v2.comboBonus;
  }

  return mult;
}
