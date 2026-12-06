/**
 * Upgrade logic: query helpers, buy, apply effects.
 * Definitions live in upgrade-defs.js.
 */
import { UPGRADE_DEFS, UPGRADE_CATEGORIES } from './upgrade-defs.js';

// Re-export so existing imports don't break
export { UPGRADE_DEFS, UPGRADE_CATEGORIES };

/** Upgrade non ancora comprati. */
export function getAvailableUpgrades(owned) {
  return UPGRADE_DEFS.filter((u) => !owned.has(u.id));
}

/** Upgrade di una categoria. */
export function getUpgradesByCategory(categoryId) {
  return UPGRADE_DEFS.filter((u) => u.category === categoryId);
}

/** Bonus tempo memorize in ms (CPU upgrades). */
export function getMemorizeBonusMs(owned) {
  let bonus = 0;
  if (owned.has('cpu_v2')) bonus += 1500;
  if (owned.has('cpu_v3')) bonus += 1500;
  if (owned.has('cpu_v4')) bonus += 2000;
  return bonus;
}

/** Detection max (base 5 + VPN bonus). */
export function getDetectionMax(owned) {
  let max = 5;
  if (owned.has('vpn_v1')) max += 2;
  if (owned.has('vpn_v2')) max += 3;
  if (owned.has('vpn_v3')) max += 5;
  return max;
}

/** Variazione detection giornaliera. Base +1, Proxy v1: 0, Proxy v2: -1. */
export function getDailyDetectionDelta(owned) {
  if (owned.has('proxy_v2')) return -1;
  if (owned.has('proxy_v1')) return 0;
  return 1;
}

/** Auto-hack giornalieri (Scripts). */
export function getAutoHackInfo(owned) {
  const hasAny = owned.has('script_v1') || owned.has('script_v2') || owned.has('script_v3');
  if (!hasAny) return { count: 0, rewardPct: 0 };
  const count = owned.has('script_v3') ? 2 : 1;
  const rewardPct = owned.has('script_v2') ? 1.0 : 0.5;
  return { count, rewardPct };
}

/** Azioni extra per giorno (RAM upgrades). */
export function getExtraActions(owned) {
  let extra = 0;
  if (owned.has('ram_v2')) extra += 1;
  if (owned.has('ram_v3')) extra += 1;
  if (owned.has('ram_v4')) extra += 2;
  return extra;
}

/** Exploit Kit v1: opzioni sbagliate da evidenziare. */
export function getExploitMarkedCount(owned) {
  if (owned.has('exploit_v1')) return 1;
  return 0;
}

/** Exploit Kit v2: opzioni da nascondere. */
export function getExploitReduceCount(owned) {
  if (owned.has('exploit_v2')) return 1;
  return 0;
}

/** Pool target giornaliero (base 4, +1 per Scanner). */
export function getTargetPoolSize(owned) {
  let size = 4;
  if (owned.has('scanner_v1')) size += 1;
  if (owned.has('scanner_v2')) size += 1;
  if (owned.has('scanner_v3')) size += 1;
  return size;
}

/**
 * Categorie sbloccate per giorno (1 nuova al giorno).
 * gg2 CPU, gg3 RAM, gg4 Scripts, gg5 Scanner, gg6 VPN,
 * gg7 Exploit Kit, gg8 Overclock, gg9 Proxy.
 * Demo: tutte dal giorno 2.
 */
const CAT_UNLOCK_ORDER = [
  [2, 'cpu'], [3, 'ram'], [4, 'scripts'], [5, 'scanner'],
  [6, 'vpn'], [7, 'exploit'], [8, 'overclock'], [9, 'proxy'],
];

export function getUnlockedCategories(day, demo) {
  if (demo && day >= 2) {
    return CAT_UNLOCK_ORDER.map((e) => e[1]);
  }
  const cats = [];
  for (const [d, id] of CAT_UNLOCK_ORDER) {
    if (day >= d) cats.push(id);
  }
  return cats;
}

/** Tenta di comprare un upgrade. */
export function buyUpgrade(state, upgradeId) {
  const def = UPGRADE_DEFS.find((u) => u.id === upgradeId);
  if (!def) return false;
  if (state.upgrades.has(def.id)) return false;
  if (state.money < def.cost) return false;

  state.money -= def.cost;
  if (state.stats) state.stats.spent += def.cost;
  state.upgrades.add(def.id);

  // RAM incrementa azioni
  if (def.category === 'ram') {
    const added = def.id === 'ram_v4' ? 2 : 1;
    state.actionsPerDay += added;
    state.actionsLeft += added;
  }

  return true;
}
