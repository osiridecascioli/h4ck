/**
 * Upgrade logic: status checks, purchasing, progressive disclosure.
 * Definitions live in data/upgrades.js — this file is logic only.
 */
import { UPGRADES } from './data/upgrades.js';
export { UPGRADES };

/**
 * Check if an upgrade is already owned.
 * @param {object} upgrades - state.upgrades
 * @param {object} upg - upgrade definition
 * @returns {boolean}
 */
export function isOwned(upgrades, upg) {
  if (upg.flag) return !!upgrades[upg.key];
  return upgrades[upg.key] >= upg.level;
}

/**
 * Check if prerequisite is met.
 * @param {object} upgrades
 * @param {object} upg
 * @returns {boolean}
 */
export function reqMet(upgrades, upg) {
  if (!upg.requires) return true;
  const req = UPGRADES.find((u) => u.id === upg.requires);
  if (!req) return true;
  return isOwned(upgrades, req);
}

/**
 * Get the display status of an upgrade.
 * @param {object} upgrades
 * @param {number} money
 * @param {object} upg
 * @returns {'owned'|'available'|'locked'|'expensive'}
 */
export function getUpgradeStatus(upgrades, money, upg) {
  if (isOwned(upgrades, upg)) return 'owned';
  if (!reqMet(upgrades, upg)) return 'locked';
  if (money >= upg.cost) return 'available';
  return 'expensive';
}

/**
 * Get upgrades visible at a given day (progressive disclosure).
 * @param {number} day
 * @returns {object[]}
 */
export function getVisibleUpgrades(day) {
  return UPGRADES.filter((u) => !u.day || u.day <= day);
}

/**
 * Filter to show only the next purchasable level per upgrade chain.
 * Owned upgrades are hidden; for each key only the lowest unowned level shows.
 * @param {object[]} visible - from getVisibleUpgrades
 * @param {object} upgrades - state.upgrades
 * @returns {object[]}
 */
export function filterNextLevel(visible, upgrades) {
  const shown = new Set();
  return visible.filter((upg) => {
    if (isOwned(upgrades, upg)) return false;
    if (upg.flag) return true; // flags are one-off, always show if unowned
    if (shown.has(upg.key)) return false;
    shown.add(upg.key);
    return true;
  });
}

/**
 * Purchase an upgrade (mutates state).
 * @param {object} state
 * @param {object} upg
 * @returns {boolean} true if purchased
 */
export function buyUpgrade(state, upg) {
  if (isOwned(state.upgrades, upg)) return false;
  if (!reqMet(state.upgrades, upg)) return false;
  if (state.money < upg.cost) return false;
  state.money -= upg.cost;
  if (upg.flag) {
    state.upgrades[upg.key] = true;
  } else {
    state.upgrades[upg.key] = upg.level;
  }
  return true;
}
