import { DAY, REWARD } from '../utils/constants.js';

/**
 * Definizioni varianti per tier.
 */
export const TIER1_VARIANTS = [
  {
    id: 'mail', label: 'MAIL', namePrefix: 'mail_server',
    symbolCount: 4, optionCount: 3, similarOptions: false,
    memorizeMs: 3000, tier: 1, actionCost: 1,
  },
  {
    id: 'web', label: 'WEB', namePrefix: 'web_server',
    symbolCount: 4, optionCount: 3, similarOptions: true,
    memorizeMs: 3000, tier: 1, actionCost: 1,
  },
  {
    id: 'dns', label: 'DNS', namePrefix: 'dns_server',
    symbolCount: 5, optionCount: 3, similarOptions: false,
    memorizeMs: 2500, tier: 1, actionCost: 1,
  },
];

export const TIER2_VARIANTS = [
  {
    id: 'db', label: 'DATABASE', namePrefix: 'corp_db',
    symbolCount: 5, optionCount: 4, similarOptions: true,
    memorizeMs: 3000, tier: 2, actionCost: 2,
  },
  {
    id: 'api', label: 'API', namePrefix: 'api_gateway',
    symbolCount: 5, optionCount: 4, similarOptions: true,
    memorizeMs: 3000, tier: 2, actionCost: 2,
  },
];

export const TIER3_VARIANTS = [
  {
    id: 'firewall', label: 'FIREWALL', namePrefix: 'firewall',
    symbolCount: 5, optionCount: 4, similarOptions: true,
    memorizeMs: 2500, tier: 3, actionCost: 3,
  },
  {
    id: 'vault', label: 'VAULT', namePrefix: 'sec_vault',
    symbolCount: 5, optionCount: 4, similarOptions: true,
    memorizeMs: 2500, tier: 3, actionCost: 3,
  },
];

/** Variante speciale: target finale. */
export const FINALE_VARIANT = {
  id: 'finale', label: 'FINALE', namePrefix: 'MEGACORP_MAINFRAME',
  tier: 'finale', actionCost: 'all', // costa tutte le azioni del giorno
  totalRounds: 4,
};

/** Giorno minimo per il target finale. */
export const FINALE_DAY = 12;

/** Reward ranges per tier. */
const TIER_REWARDS = {
  1: { min: 200, max: 500 },
  2: { min: 1500, max: 3000 },
  3: { min: 5000, max: 10000 },
};

/**
 * Genera un nome target generico con numero random.
 * @param {string} prefix
 * @returns {string}
 */
function generateName(prefix) {
  const num = String(Math.floor(Math.random() * 100)).padStart(2, '0');
  return `${prefix}_${num}`;
}

/**
 * Genera un reward casuale per tier 1 (arrotondato a 50).
 * @returns {number}
 */
export function randomReward() {
  const raw = REWARD.min + Math.random() * (REWARD.max - REWARD.min);
  return Math.round(raw / 50) * 50;
}

/**
 * Genera un reward casuale per un dato tier (arrotondato a 50).
 * @param {number} tier
 * @returns {number}
 */
export function randomRewardForTier(tier) {
  const range = TIER_REWARDS[tier] || TIER_REWARDS[1];
  const raw = range.min + Math.random() * (range.max - range.min);
  return Math.round(raw / 50) * 50;
}

/**
 * Sceglie una variante casuale da un array.
 * @param {object[]} variants
 * @returns {object}
 */
function pickVariant(variants) {
  return variants[Math.floor(Math.random() * variants.length)];
}

/**
 * Restituisce i tier sbloccati per il giorno corrente.
 * @param {number} day
 * @returns {number[]}
 */
export function getUnlockedTiers(day) {
  const tiers = [1];
  if (day >= 5) tiers.push(2);
  if (day >= 8) tiers.push(3);
  return tiers;
}

/**
 * Restituisce le varianti per un dato tier.
 * @param {number} tier
 * @returns {object[]}
 */
function getVariantsForTier(tier) {
  if (tier === 2) return TIER2_VARIANTS;
  if (tier === 3) return TIER3_VARIANTS;
  return TIER1_VARIANTS;
}

/**
 * Genera la lista di target disponibili per il giorno.
 * @param {number} [day=1] - Giorno corrente
 * @param {number} [poolSize=4] - Dimensione del pool (base 4, aumentata da Scanner)
 * @returns {{ name: string, reward: number, variant: object, status: string }[]}
 */
export function generateTargets(day, poolSize) {
  const d = day || 1;
  const size = poolSize || DAY.targetCount;
  const tiers = getUnlockedTiers(d);
  const targets = [];

  // Garantisci almeno 1 target per ogni tier sbloccato (dal più alto al più basso)
  for (let i = tiers.length - 1; i >= 0; i--) {
    const tier = tiers[i];
    const variant = pickVariant(getVariantsForTier(tier));
    targets.push({
      name: generateName(variant.namePrefix),
      reward: randomRewardForTier(tier),
      variant,
      status: 'available',
    });
  }

  // Riempi il resto con tier 1
  while (targets.length < size) {
    const variant = pickVariant(TIER1_VARIANTS);
    targets.push({
      name: generateName(variant.namePrefix),
      reward: randomRewardForTier(1),
      variant,
      status: 'available',
    });
  }

  const shuffled = targets.sort(() => Math.random() - 0.5);

  // Target finale dal giorno 12+ — in cima, non conta come slot
  if (d >= FINALE_DAY) {
    shuffled.unshift({
      name: 'MEGACORP_MAINFRAME',
      reward: 50000,
      variant: FINALE_VARIANT,
      status: 'available',
      isFinale: true,
    });
  }

  return shuffled;
}
