import { DAY, REWARD } from '../utils/constants.js';

/**
 * Definizioni varianti tier 1.
 */
export const TIER1_VARIANTS = [
  {
    id: 'mail',
    label: 'MAIL',
    namePrefix: 'mail_server',
    symbolCount: 4,
    optionCount: 3,
    similarOptions: false,
    memorizeMs: 3000,
    tier: 1,
  },
  {
    id: 'web',
    label: 'WEB',
    namePrefix: 'web_server',
    symbolCount: 4,
    optionCount: 3,
    similarOptions: true,
    memorizeMs: 3000,
    tier: 1,
  },
  {
    id: 'dns',
    label: 'DNS',
    namePrefix: 'dns_server',
    symbolCount: 5,
    optionCount: 3,
    similarOptions: false,
    memorizeMs: 2500,
    tier: 1,
  },
];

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
 * Genera un reward casuale tra min e max (arrotondato a 50).
 * @returns {number}
 */
export function randomReward() {
  const raw = REWARD.min + Math.random() * (REWARD.max - REWARD.min);
  return Math.round(raw / 50) * 50;
}

/**
 * Sceglie una variante casuale.
 * @returns {object}
 */
function pickVariant() {
  return TIER1_VARIANTS[Math.floor(Math.random() * TIER1_VARIANTS.length)];
}

/**
 * Genera la lista di target disponibili per il giorno.
 * Esattamente 4 target unici, mix delle 3 varianti.
 * Ogni target ha uno stato ('available').
 * @returns {{ name: string, reward: number, variant: object, status: string }[]}
 */
export function generateTargets() {
  const targets = [];
  const guaranteed = [...TIER1_VARIANTS].sort(() => Math.random() - 0.5);

  for (let i = 0; i < DAY.targetCount; i++) {
    const variant = i < guaranteed.length ? guaranteed[i] : pickVariant();
    targets.push({
      name: generateName(variant.namePrefix),
      reward: randomReward(),
      variant,
      status: 'available', // 'available' | 'hacked' | 'skipped' | 'failed'
    });
  }

  return targets.sort(() => Math.random() - 0.5);
}
