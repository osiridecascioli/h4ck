/**
 * Definizioni upgrade e logica di acquisto.
 */

/** Lista upgrade in ordine di disponibilità. */
export const UPGRADE_DEFS = [
  {
    id: 'cpu_v2',
    name: 'CPU v2',
    desc: '1 wrong option dimmed',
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
    desc: 'Detection max +1',
    cost: 3500,
  },
];

/**
 * Restituisce gli upgrade disponibili (non ancora comprati).
 * @param {Set<string>} owned - Set di id upgrade posseduti
 * @returns {object[]}
 */
export function getAvailableUpgrades(owned) {
  return UPGRADE_DEFS.filter((u) => !owned.has(u.id));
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
  if (state.money < def.cost) return false;

  state.money -= def.cost;
  state.upgrades.add(def.id);

  // Applica effetti immediati
  if (def.id === 'ram_v2') {
    state.actionsPerDay += 1;
    state.actionsLeft += 1; // bonus immediato per il giorno corrente
  }

  return true;
}
