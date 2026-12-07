/**
 * Upgrade logic: query helpers, buy, apply effects.
 * Definitions live in upgrade-defs.js. Values from game-config.json.
 */
import { getConfig } from '../config/config.js';
import { playUpgradeBuy } from '../audio.js';
import { getUpgradeDefs, UPGRADE_CATEGORIES } from './upgrade-defs.js';

export { UPGRADE_CATEGORIES, getUpgradeDefs as UPGRADE_DEFS };

/** Upgrade non ancora comprati. */
export function getAvailableUpgrades(owned) {
  return getUpgradeDefs().filter((u) => !owned.has(u.id));
}

/** Upgrade di una categoria. */
export function getUpgradesByCategory(categoryId) {
  return getUpgradeDefs().filter((u) => u.category === categoryId);
}

/** Bonus tempo memorize in ms (CPU upgrades). */
export function getMemorizeBonusMs(owned) {
  const u = getConfig().upgrades;
  let bonus = 0;
  if (owned.has('decoder_v2')) bonus += u.decoder_v2.memorizeBonus;
  if (owned.has('decoder_v3')) bonus += u.decoder_v3.memorizeBonus;
  if (owned.has('decoder_v4')) bonus += u.decoder_v4.memorizeBonus;
  return bonus;
}

/** Detection max (base + VPN bonus). */
export function getDetectionMax(owned) {
  const cfg = getConfig();
  let max = cfg.detection.maxBase;
  if (owned.has('vpn_v1')) max += cfg.upgrades.vpn_v1.detMaxBonus;
  if (owned.has('vpn_v2')) max += cfg.upgrades.vpn_v2.detMaxBonus;
  if (owned.has('vpn_v3')) max += cfg.upgrades.vpn_v3.detMaxBonus;
  return max;
}

/** Variazione detection giornaliera. Base +1, Proxy v1: 0, Proxy v2: -1. */
/** Delta detection giornaliero (base + proxy modifier). */
export function getDailyDetectionDelta(owned, baseGrowth) {
  const base = baseGrowth ?? 1;
  const u = getConfig().upgrades;
  // Proxy v1: blocca completamente (delta = 0)
  // Proxy v2: riduce di 1 dal base (può andare negativo)
  if (owned.has('proxy_v2')) return base + u.proxy_v2.detDailyMod; // -1
  if (owned.has('proxy_v1')) return 0; // blocca
  return base;
}

/** Auto-hack giornalieri (Scripts). */
export function getAutoHackInfo(owned) {
  const u = getConfig().upgrades;
  const hasAny = owned.has('script_v1') || owned.has('script_v2') || owned.has('script_v3');
  if (!hasAny) return { count: 0, rewardPct: 0 };
  const count = (u.script_v1.autoHack || 1) + (owned.has('script_v3') ? (u.script_v3.autoHack || 1) : 0);
  const rewardPct = owned.has('script_v2') ? u.script_v2.autoRewardPct : u.script_v1.autoRewardPct;
  return { count, rewardPct };
}

/** Azioni extra per giorno (RAM upgrades). */
export function getExtraActions(owned) {
  const u = getConfig().upgrades;
  let extra = 0;
  if (owned.has('ram_v2')) extra += u.ram_v2.actions;
  if (owned.has('ram_v3')) extra += u.ram_v3.actions;
  if (owned.has('ram_v4')) extra += u.ram_v4.actions;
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

/** Pool job giornaliero (base da config, +1 per Scanner). */
/** Bonus extra target da Scanner (senza base). */
export function getScannerBonus(owned) {
  const u = getConfig().upgrades;
  let bonus = 0;
  if (owned.has('scanner_v1')) bonus += u.scanner_v1.extraTargets;
  if (owned.has('scanner_v2')) bonus += u.scanner_v2.extraTargets;
  if (owned.has('scanner_v3')) bonus += u.scanner_v3.extraTargets;
  return bonus;
}

/** Pool size totale (base da default + scanner bonus). Legacy compat. */
export function getJobPoolSize(owned) {
  return getConfig().days.jobsPerDay.default + getScannerBonus(owned);
}

/** Categorie sbloccate per giorno. Demo: tutte dal giorno allCategoriesDay. */
export function getUnlockedCategories(day, demo) {
  const cfg = getConfig();
  if (demo && day >= cfg.demo.allCategoriesDay) {
    return Object.keys(cfg.categoryUnlockDay);
  }
  const cats = [];
  for (const [id, d] of Object.entries(cfg.categoryUnlockDay)) {
    if (day >= d) cats.push(id);
  }
  return cats;
}

/** Tenta di comprare un upgrade. */
export function buyUpgrade(state, upgradeId) {
  const def = getUpgradeDefs().find((u) => u.id === upgradeId);
  if (!def) return false;
  if (state.upgrades.has(def.id)) return false;
  if (state.money < def.cost) return false;

  state.money -= def.cost;
  if (state.stats) state.stats.spent += def.cost;
  state.upgrades.add(def.id);
  if (state.upgradeLog) state.upgradeLog.push({ id: def.id, day: state.day, cost: def.cost });
  playUpgradeBuy();

  // RAM incrementa azioni
  if (def.category === 'ram') {
    const added = getConfig().upgrades[def.id].actions;
    state.actionsPerDay += added;
    state.actionsLeft += added;
  }

  return true;
}
