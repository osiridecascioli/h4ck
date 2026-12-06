/**
 * Target generation: pool, tiers, rewards, finale.
 * Definitions live in target-defs.js.
 */
import { getConfig } from '../config/config.js';
import {
  TIER1_VARIANTS, TIER2_VARIANTS, TIER3_VARIANTS,
  FINALE_VARIANT, getFinaleDay, getTierRewards,
} from './target-defs.js';

// Re-export so existing imports don't break
export {
  TIER1_VARIANTS, TIER2_VARIANTS, TIER3_VARIANTS,
  FINALE_VARIANT, getFinaleDay,
} from './target-defs.js';

/** Genera un nome target con numero random. */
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

/** Varianti per tier. */
function getVariantsForTier(tier) {
  if (tier === 2) return TIER2_VARIANTS;
  if (tier === 3) return TIER3_VARIANTS;
  return TIER1_VARIANTS;
}

/**
 * Genera la lista di target per il giorno.
 * @param {number} [day=1]
 * @param {number} [poolSize=4]
 * @param {boolean} [demo=false]
 */
export function generateTargets(day, poolSize, demo) {
  const d = day || 1;
  const size = poolSize || getConfig().days.targetsPerDay.default;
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
    const variant = pickVariant(TIER1_VARIANTS);
    targets.push({
      name: generateName(variant.namePrefix),
      reward: randomRewardForTier(1),
      variant, status: 'available',
    });
  }

  const shuffled = targets.sort(() => Math.random() - 0.5);

  // Finale — in cima, non conta come slot
  const cfg = getConfig();
  const finaleDay = demo ? cfg.demo.finaleDay : getFinaleDay();
  if (d >= finaleDay) {
    shuffled.unshift({
      name: 'MEGACORP_MAINFRAME', reward: cfg.finale.reward,
      variant: FINALE_VARIANT, status: 'available', isFinale: true,
    });
  }

  return shuffled;
}
