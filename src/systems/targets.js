import { DAY, REWARD } from '../utils/constants.js';

/** Pool di nomi target tier 1 */
const TARGET_NAMES = [
  'mail_srv_04', 'smtp_relay_11', 'pop3_node_07', 'imap_gw_02',
  'mail_bkup_19', 'mx_handler_03', 'postfix_dm_08', 'dovecot_01',
  'exim_srv_14', 'sendgrid_px_06', 'maildir_rt_22', 'zimbra_nd_05',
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
 * Genera la lista di target disponibili per il giorno.
 * @returns {{ name: string, reward: number }[]}
 */
export function generateTargets() {
  const shuffled = [...TARGET_NAMES].sort(() => Math.random() - 0.5);
  const targets = [];
  for (let i = 0; i < DAY.targetCount; i++) {
    targets.push({
      name: shuffled[i % shuffled.length],
      reward: randomReward(),
    });
  }
  return targets;
}
