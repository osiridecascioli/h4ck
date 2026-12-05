/**
 * Definizioni upgrade e logica di acquisto.
 */

/** Lista upgrade in ordine di disponibilità. */
export const UPGRADE_DEFS = [
  {
    id: 'cpu_v2',
    name: 'CPU v2',
    desc: 'Memorize +1.5s',
    cost: 1500,
  },
  {
    id: 'ram_v2',
    name: 'RAM v2',
    desc: '+1 action/day',
    cost: 1800,
  },
  {
    id: 'cpu_v3',
    name: 'CPU v3',
    desc: 'Memorize +3s',
    cost: 3500,
    requires: 'cpu_v2',
  },
];

/**
 * Restituisce gli upgrade disponibili (non ancora comprati, requisiti soddisfatti).
 * @param {Set<string>} owned - Set di id upgrade posseduti
 * @returns {object[]}
 */
export function getAvailableUpgrades(owned) {
  return UPGRADE_DEFS.filter((u) => {
    if (owned.has(u.id)) return false;
    if (u.requires && !owned.has(u.requires)) return false;
    return true;
  });
}

/**
 * Calcola il bonus tempo memorize in ms dagli upgrade posseduti.
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getMemorizeBonusMs(owned) {
  let bonus = 0;
  if (owned.has('cpu_v2')) bonus += 1500;
  if (owned.has('cpu_v3')) bonus += 3000;
  return bonus;
}

/**
 * Tenta di comprare un upgrade.
 * @param {object} state - Game state
 * @param {string} upgradeId - ID dell'upgrade
 * @returns {boolean} true se acquistato
 */
export function buyUpgrade(state, upgradeId) {
  const def = UPGRADE_DEFS.find((u) => u.id === upgradeId);
  if (!def) return false;
  if (state.upgrades.has(def.id)) return false;
  if (def.requires && !state.upgrades.has(def.requires)) return false;
  if (state.money < def.cost) return false;

  state.money -= def.cost;
  state.upgrades.add(def.id);

  // Applica effetti immediati
  if (def.id === 'ram_v2') {
    state.actionsPerDay += 1;
    state.actionsLeft += 1;
  }

  return true;
}
