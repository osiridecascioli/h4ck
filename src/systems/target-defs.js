/**
 * Target variant definitions — pure data, no logic.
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
  tier: 'finale', actionCost: 'all',
  totalRounds: 4,
};

/** Giorno minimo per il target finale (normal mode). */
export const FINALE_DAY = 12;

/** Reward ranges per tier. */
export const TIER_REWARDS = {
  1: { min: 300, max: 700 },
  2: { min: 2000, max: 4000 },
  3: { min: 7000, max: 12000 },
};
