/**
 * Target generation: pool, tiers, rewards, finale.
 * Definitions live in job-defs.js.
 */
import { getConfig } from '../config/config.js';
import {
  FINALE_VARIANT, getFinaleDay, getTierRewards,
  getVariantsForTier,
} from './job-defs.js';

// Re-export
export {
  FINALE_VARIANT, getFinaleDay, getVariantsForTier,
} from './job-defs.js';

/** Genera un nome job con numero random. */
function generateName(prefix) {
  const num = String(Math.floor(Math.random() * 100)).padStart(2, '0');
  return `${prefix}_${num}`;
}

/** Reward casuale per tier 1 (arrotondato a 50). */
export function randomReward() {
  return randomRewardForTier(1);
}

/** Reward casuale per un dato tier (arrotondato a 50). */
export function randomRewardForTier(tier) {
  const rewards = getTierRewards();
  const range = rewards[tier] || rewards[1];
  const raw = range.min + Math.random() * (range.max - range.min);
  return Math.round(raw / 50) * 50;
}

/** Sceglie una variante casuale. */
function pickVariant(variants) {
  return variants[Math.floor(Math.random() * variants.length)];
}

/**
 * Tier sbloccati per il giorno corrente.
 * @param {number} day
 * @param {boolean} [demo] - Demo: T2 day 2, T3 day 4
 */
export function getUnlockedTiers(day, demo) {
  const cfg = getConfig();
  const unlock = demo ? cfg.demo.tierUnlockDay : cfg.tierUnlockDay;
  const tiers = [1];
  if (day >= (unlock['2'] || 5)) tiers.push(2);
  if (day >= (unlock['3'] || 8)) tiers.push(3);
  return tiers;
}

// getVariantsForTier importato da job-defs.js

/**
 * Genera la lista di job per il giorno.
 * @param {number} [day=1]
 * @param {number} [poolSize=4]
 * @param {boolean} [demo=false]
 */
export function generateJobs(day, poolSize, demo) {
  const d = day || 1;
  const jpd = getConfig().days.jobsPerDay;
  const size = poolSize || (jpd[String(d)] ?? jpd.default);
  const tiers = getUnlockedTiers(d, demo);
  const targets = [];

  // Almeno 1 target per tier sbloccato (dal più alto)
  for (let i = tiers.length - 1; i >= 0; i--) {
    const tier = tiers[i];
    const variant = pickVariant(getVariantsForTier(tier));
    targets.push({
      name: generateName(variant.namePrefix),
      reward: randomRewardForTier(tier),
      variant, status: 'available',
    });
  }

  while (targets.length < size) {
    const variant = pickVariant(getVariantsForTier(1));
    targets.push({
      name: generateName(variant.namePrefix),
      reward: randomRewardForTier(1),
      variant, status: 'available',
    });
  }

  // Ordina per reward decrescente (finale e day job aggiunti dopo)
  const shuffled = targets.sort((a, b) => b.reward - a.reward);

  // Finale — in cima, non conta come slot
  const cfg = getConfig();
  const finaleDay = demo ? cfg.demo.finaleDay : getFinaleDay();
  if (d >= finaleDay) {
    shuffled.unshift({
      name: 'MEGACORP_MAINFRAME', reward: cfg.finale.reward,
      variant: FINALE_VARIANT, status: 'available', isFinale: true,
    });
  }

  // Day Job — in fondo dal giorno 3+, non conta come slot
  if (d >= 3) {
    shuffled.push({
      name: 'Day Job', reward: cfg.dayJob.reward,
      variant: { tier: 0, actionCost: cfg.dayJob.actionCost },
      status: 'available', isDayJob: true,
    });
  }

  return shuffled;
}
