import { DAY, REWARD } from '../utils/constants.js';

/**
 * Definizioni varianti tier 1.
 * Ogni variante ha pool nomi, parametri pattern e tempo memorize.
 */
export const TIER1_VARIANTS = [
  {
    id: 'mail',
    label: 'MAIL',
    names: ['dovecot_mail_07', 'postfix_mail_03', 'exim_mail_14', 'sendmail_relay_09'],
    symbolCount: 4,
    optionCount: 3,
    similarOptions: false, // opzioni distinte (possono differire di >1 simbolo)
    memorizeMs: 3000,
  },
  {
    id: 'web',
    label: 'WEB',
    names: ['nginx_web_12', 'apache_web_05', 'lighttpd_web_18', 'caddy_web_02'],
    symbolCount: 4,
    optionCount: 3,
    similarOptions: true, // opzioni molto simili (1 solo simbolo diverso)
    memorizeMs: 3000,
  },
  {
    id: 'dns',
    label: 'DNS',
    names: ['bind_dns_03', 'dnsmasq_dns_11', 'unbound_dns_06', 'coredns_dns_15'],
    symbolCount: 5,
    optionCount: 3,
    similarOptions: false,
    memorizeMs: 2500,
  },
];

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
 * Mix delle 3 varianti.
 * @returns {{ name: string, reward: number, variant: object }[]}
 */
export function generateTargets() {
  const targets = [];
  // Garantisci almeno 1 di ogni variante, poi riempi random
  const guaranteed = [...TIER1_VARIANTS].sort(() => Math.random() - 0.5);

  for (let i = 0; i < DAY.targetCount; i++) {
    const variant = i < guaranteed.length ? guaranteed[i] : pickVariant();
    const name = variant.names[Math.floor(Math.random() * variant.names.length)];
    targets.push({
      name,
      reward: randomReward(),
      variant,
    });
  }

  // Mescola l'ordine finale
  return targets.sort(() => Math.random() - 0.5);
}
