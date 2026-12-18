/**
 * Feed line templates for Phase 3 activity log.
 * Each task has a pool of messages; one is picked at random per tick.
 */

const TARGETS = [
  'mail_srv', 'web_proxy', 'dns_root', 'ftp_node', 'ssh_gate',
  'api_gw', 'db_master', 'cdn_edge', 'vpn_hub', 'ldap_core',
];
const PORTS = [22, 80, 443, 3306, 5432, 8080, 8443, 27017, 6379, 11211];

/** Pick a random element from an array. */
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

/** Random integer in [min, max]. */
function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

/** Format money with k suffix. */
function $(n) { return n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n}`; }

const TEMPLATES = {
  MINE: (id) => [
    `${id} → mining block #${rnd(1000, 9999)}`,
    `${id} → hash found +${$(rnd(800, 3000))}`,
    `${id} → submitting proof-of-work...`,
    `${id} → GPU cycle ${rnd(10, 99)}% → +${$(rnd(500, 2500))}`,
  ],
  LAUNDER: (id) => [
    `${id} → routing ${$(rnd(2000, 12000))} through proxy`,
    `${id} → cleaning transaction log...`,
    `${id} → spoofing origin: ${pick(TARGETS)}`,
    `${id} → blocking MEGACORP patch request`,
  ],
  HACK: (id) => [
    `${id} → ${pick(TARGETS)} brute-force ✓`,
    `${id} → exploiting vuln #${rnd(1, 50)}...`,
    `${id} → payload delivered to ${pick(TARGETS)}`,
    `${id} → ${pick(TARGETS)} firewall bypass ✓`,
  ],
  SCAN: (id) => [
    `${id} → scanning port ${pick(PORTS)}...`,
    `${id} → found vuln on ${pick(TARGETS)}`,
    `${id} → mapping ${pick(TARGETS)} topology`,
    `${id} → fingerprint: ${pick(TARGETS)} v${rnd(1, 4)}.${rnd(0, 9)}`,
  ],
};

/**
 * Generate a feed line for a machine.
 * @param {string} id - Machine id (e.g. "node-01")
 * @param {string} task - Current task (MINE/LAUNDER/HACK/SCAN)
 * @returns {string}
 */
export function generateFeedLine(id, task) {
  const pool = TEMPLATES[task];
  if (!pool) return `${id} → idle`;
  return pick(pool(id));
}

/** Max feed lines to keep in state. */
export const FEED_CAP = 50;
