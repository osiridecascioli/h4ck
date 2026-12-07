/**
 * Target variant definitions — built from config tierVariants.
 * Each variant (mail/web/dns) exists at every tier with its identity.
 */
import { getConfig } from '../config/config.js';

/** Costruisce le varianti per un dato tier dal config. */
export function getVariantsForTier(tier) {
  const cfg = getConfig();
  const tv = cfg.pattern.tierVariants[String(tier)];
  if (!tv) return [];
  const varDefs = cfg.pattern.variants;
  const actionCost = cfg.tiers[String(tier)].actionCost;

  return Object.keys(varDefs).map((id) => {
    const def = varDefs[id];
    const tv2 = tv[id];
    return {
      id, label: id.toUpperCase(), namePrefix: def.namePrefix,
      tier, actionCost,
      symbolCount: tv.symbols,
      optionCount: tv2.options,
      similarOptions: tv2.similar || false,
      swap: tv2.swap || false,
      memorizeMs: tv2.memorizeMs,
    };
  });
}

/** Variante speciale: target finale. */
export const FINALE_VARIANT = {
  id: 'finale', label: 'FINALE', namePrefix: 'MEGACORP_MAINFRAME',
  tier: 'finale', actionCost: 'all',
  totalRounds: 4,
};

/** Giorno minimo per il target finale (normal mode). */
export function getFinaleDay() { return getConfig().days.finaleDay; }

/** Reward ranges per tier — from config. */
export function getTierRewards() {
  const t = getConfig().tiers;
  return {
    1: { min: t['1'].rewardMin, max: t['1'].rewardMax },
    2: { min: t['2'].rewardMin, max: t['2'].rewardMax },
    3: { min: t['3'].rewardMin, max: t['3'].rewardMax },
  };
}
