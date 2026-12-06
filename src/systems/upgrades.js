/**
 * Upgrade logic: query helpers, buy, apply effects.
 * Definitions live in upgrade-defs.js.
 */
import { UPGRADE_DEFS, UPGRADE_CATEGORIES } from './upgrade-defs.js';

// Re-export so existing imports don't break
export { UPGRADE_DEFS, UPGRADE_CATEGORIES };

/**
 * Restituisce gli upgrade disponibili (non ancora comprati, requisiti soddisfatti).
 * @param {Set<string>} owned - Set di id upgrade posseduti
 * @returns {object[]}
 */
export function getAvailableUpgrades(owned) {
  return UPGRADE_DEFS.filter((u) => !owned.has(u.id));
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
  const hasAny = owned.has('script_v1') || owned.has('script_v2') || owned.has('script_v3');
  if (!hasAny) return { count: 0, rewardPct: 0 };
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
  if (day >= 3) cats.push('scripts', 'scanner', 'vpn');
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
  if (state.money < def.cost) return false;

  state.money -= def.cost;
  if (state.stats) state.stats.spent += def.cost;
  state.upgrades.add(def.id);

  // Applica effetti immediati — RAM incrementa azioni
  if (def.category === 'ram') {
    const added = def.id === 'ram_v4' ? 2 : 1;
    state.actionsPerDay += added;
    state.actionsLeft += added;
  }

  return true;
}
