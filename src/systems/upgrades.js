/**
 * Definizioni upgrade e logica di acquisto.
 * 7 categorie, ognuna con la sua funzione. 1 nome = 1 funzione.
 */

/** Lista upgrade in ordine di disponibilità. */
export const UPGRADE_DEFS = [
  // CPU — Tempo memorizzazione
  { id: 'cpu_v2', category: 'cpu', name: 'CPU v2', desc: 'Memorize +1.5s', cost: 1500 },
  { id: 'cpu_v3', category: 'cpu', name: 'CPU v3', desc: 'Memorize +1.5s', cost: 4000, requires: 'cpu_v2' },
  { id: 'cpu_v4', category: 'cpu', name: 'CPU v4', desc: 'Memorize +2s', cost: 8000, requires: 'cpu_v3' },

  // RAM — Azioni per giorno
  { id: 'ram_v2', category: 'ram', name: 'RAM v2', desc: '+1 action/day', cost: 2000 },
  { id: 'ram_v3', category: 'ram', name: 'RAM v3', desc: '+1 action/day', cost: 5000, requires: 'ram_v2' },
  { id: 'ram_v4', category: 'ram', name: 'RAM v4', desc: '+2 actions/day', cost: 12000, requires: 'ram_v3' },

  // Scripts — Automazione
  { id: 'script_v1', category: 'scripts', name: 'Script v1', desc: 'Auto-hack 1 T1/day (50%)', cost: 2500 },
  { id: 'script_v2', category: 'scripts', name: 'Script v2', desc: 'Auto-hack at 100%', cost: 6000, requires: 'script_v1' },
  { id: 'script_v3', category: 'scripts', name: 'Script v3', desc: 'Auto-hack 2 targets/day', cost: 14000, requires: 'script_v2' },

  // VPN — Detection max
  { id: 'vpn_v1', category: 'vpn', name: 'VPN v1', desc: 'Detection max +2', cost: 3000 },
  { id: 'vpn_v2', category: 'vpn', name: 'VPN v2', desc: 'Detection max +3', cost: 8000, requires: 'vpn_v1' },
  { id: 'vpn_v3', category: 'vpn', name: 'VPN v3', desc: 'Detection max +5', cost: 18000, requires: 'vpn_v2' },

  // Proxy — Riduzione detection
  { id: 'proxy_v1', category: 'proxy', name: 'Proxy v1', desc: 'No daily detection +1', cost: 5000 },
  { id: 'proxy_v2', category: 'proxy', name: 'Proxy v2', desc: 'Detection -1/day', cost: 15000, requires: 'proxy_v1' },

  // Exploit Kit — Vantaggio pattern
  { id: 'exploit_v1', category: 'exploit', name: 'Exploit v1', desc: '1 wrong option marked', cost: 3500 },
  { id: 'exploit_v2', category: 'exploit', name: 'Exploit v2', desc: 'Options reduced by 1', cost: 10000, requires: 'exploit_v1' },

  // Overclock — Combo
  { id: 'overclock_v1', category: 'overclock', name: 'Overclock v1', desc: 'Combo +0.5 per tier', cost: 4000 },
  { id: 'overclock_v2', category: 'overclock', name: 'Overclock v2', desc: 'Combo 5+ = x4.0', cost: 12000, requires: 'overclock_v1' },

  // Scanner — Target nel pool
  { id: 'scanner_v1', category: 'scanner', name: 'Scanner v1', desc: '5th target in pool', cost: 2500 },
  { id: 'scanner_v2', category: 'scanner', name: 'Scanner v2', desc: '6th target in pool', cost: 7000, requires: 'scanner_v1' },
  { id: 'scanner_v3', category: 'scanner', name: 'Scanner v3', desc: '7th target in pool', cost: 16000, requires: 'scanner_v2' },
];

/** Categorie per la skill tree UI. */
export const UPGRADE_CATEGORIES = [
  { id: 'cpu', label: 'CPU', color: '#00e5ff' },
  { id: 'ram', label: 'RAM', color: '#00ff41' },
  { id: 'scripts', label: 'SCRIPTS', color: '#ffdd00' },
  { id: 'vpn', label: 'VPN', color: '#ff8800' },
  { id: 'proxy', label: 'PROXY', color: '#ff0040' },
  { id: 'exploit', label: 'EXPLOIT', color: '#cc44ff' },
  { id: 'overclock', label: 'OVERCLOCK', color: '#ff66aa' },
  { id: 'scanner', label: 'SCANNER', color: '#44ddff' },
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
 * Restituisce gli upgrade di una categoria.
 * @param {string} categoryId
 * @returns {object[]}
 */
export function getUpgradesByCategory(categoryId) {
  return UPGRADE_DEFS.filter((u) => u.category === categoryId);
}

/**
 * Calcola il bonus tempo memorize in ms dagli upgrade posseduti.
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getMemorizeBonusMs(owned) {
  let bonus = 0;
  if (owned.has('cpu_v2')) bonus += 1500;
  if (owned.has('cpu_v3')) bonus += 1500;
  if (owned.has('cpu_v4')) bonus += 2000;
  return bonus;
}

/**
 * Calcola il detection max (base + VPN bonus).
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getDetectionMax(owned) {
  let max = 5;
  if (owned.has('vpn_v1')) max += 2;
  if (owned.has('vpn_v2')) max += 3;
  if (owned.has('vpn_v3')) max += 5;
  return max;
}

/**
 * Calcola la variazione detection giornaliera.
 * Base: +1/giorno. Proxy v1: 0. Proxy v2: -1.
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getDailyDetectionDelta(owned) {
  if (owned.has('proxy_v2')) return -1;
  if (owned.has('proxy_v1')) return 0;
  return 1;
}

/**
 * Calcola il numero di auto-hack giornalieri e la percentuale reward.
 * @param {Set<string>} owned
 * @returns {{ count: number, rewardPct: number }}
 */
export function getAutoHackInfo(owned) {
  if (!owned.has('script_v1')) return { count: 0, rewardPct: 0 };
  const count = owned.has('script_v3') ? 2 : 1;
  const rewardPct = owned.has('script_v2') ? 1.0 : 0.5;
  return { count, rewardPct };
}

/**
 * Restituisce quante azioni extra per giorno danno gli upgrade RAM.
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getExtraActions(owned) {
  let extra = 0;
  if (owned.has('ram_v2')) extra += 1;
  if (owned.has('ram_v3')) extra += 1;
  if (owned.has('ram_v4')) extra += 2;
  return extra;
}

/**
 * Exploit Kit: quante opzioni sbagliate evidenziare.
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getExploitMarkedCount(owned) {
  if (owned.has('exploit_v1')) return 1;
  return 0;
}

/**
 * Exploit Kit v2: ridurre opzioni di quante.
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getExploitReduceCount(owned) {
  if (owned.has('exploit_v2')) return 1;
  return 0;
}

/**
 * Numero di target nel pool giornaliero (base 4, +1 per ogni Scanner).
 * @param {Set<string>} owned
 * @returns {number}
 */
export function getTargetPoolSize(owned) {
  let size = 4;
  if (owned.has('scanner_v1')) size += 1;
  if (owned.has('scanner_v2')) size += 1;
  if (owned.has('scanner_v3')) size += 1;
  return size;
}

/**
 * Categorie sbloccate per giorno.
 * @param {number} day
 * @returns {string[]}
 */
export function getUnlockedCategories(day) {
  const cats = ['cpu', 'ram'];
  if (day >= 3) cats.push('scripts', 'scanner');
  if (day >= 5) cats.push('vpn');
  if (day >= 7) cats.push('proxy', 'exploit', 'overclock');
  return cats;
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

  // Applica effetti immediati — RAM incrementa azioni
  if (def.category === 'ram') {
    const added = def.id === 'ram_v4' ? 2 : 1;
    state.actionsPerDay += added;
    state.actionsLeft += added;
  }

  return true;
}
