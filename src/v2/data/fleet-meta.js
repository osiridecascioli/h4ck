/**
 * Fleet Manager metadata — labels, icons, tooltips.
 */

/** Task display metadata. */
export const TASK_META = {
  MINE:    { icon: '⛏️',  cls: 'task-mine',    tip: 'Generates income ($) every second' },
  LAUNDER: { icon: '🧹', cls: 'task-launder', tip: 'Reduces MEGACORP patching — keeps your damage' },
  HACK:    { icon: '⚔️',  cls: 'task-hack',    tip: 'Deals damage to MEGACORP defenses (needs SCAN)' },
  SCAN:    { icon: '🔍', cls: 'task-scan',    tip: 'Finds vulnerabilities — multiplies hacking power' },
};

/** Task cycle order. */
export const TASKS = ['MINE', 'LAUNDER', 'HACK', 'SCAN'];

/** Machine type display metadata. */
export const TYPE_META = {
  balanced:    { label: 'Balanced',    icon: '🖥️',
    tip: 'Jack of all trades — equal at everything.',
    purpose: 'Starter machine — does a bit of everything' },
  gpu_cluster: { label: 'GPU Cluster', icon: '⚡',
    tip: 'High mining output. Weak at hacking and scanning.',
    purpose: 'Income machine — generates money fast' },
  proxy_chain: { label: 'Proxy Chain', icon: '🔗',
    tip: 'Blocks MEGACORP patching. Weak at mining and scanning.',
    purpose: 'Blocks MEGACORP patching — keeps your damage' },
  brute_node:  { label: 'Brute Node',  icon: '🔨',
    tip: 'High hacking damage. Weak at mining and laundering.',
    purpose: 'Attack machine — damages MEGACORP defenses' },
  sniffer:     { label: 'Sniffer',     icon: '📡',
    tip: 'Fast vulnerability scanning. Weak at mining and hacking.',
    purpose: 'Recon machine — unlocks hacking power' },
};

/**
 * Tier multipliers: TIER_MULTS[type][tier] = [mine, launder, hack, scan].
 * tier 0=v1, 1=v2, 2=v3.
 */
export const TIER_MULTS = {
  balanced:    [[1.0,1.0,1.0,1.0], [1.3,1.3,1.3,1.3], [1.6,1.6,1.6,1.6]],
  gpu_cluster: [[2.0,1.0,0.5,0.5], [2.8,1.3,0.7,0.7], [3.5,1.6,0.9,0.9]],
  proxy_chain: [[0.5,2.0,1.0,0.5], [0.7,2.8,1.3,0.7], [0.9,3.5,1.6,0.9]],
  brute_node:  [[0.5,0.5,2.0,1.0], [0.7,0.7,2.8,1.3], [0.9,0.9,3.5,1.6]],
  sniffer:     [[1.0,0.5,0.5,2.0], [1.3,0.7,0.7,2.8], [1.6,0.9,0.9,3.5]],
};

/** Max tier index (v3). */
export const MAX_TIER = 2;

/** Tier display labels. */
export const TIER_LABELS = ['v1', 'v2', 'v3'];

/**
 * Get mult array for a machine, using its tier.
 * @param {string} type - Machine type
 * @param {number} tier - 0/1/2
 * @returns {number[]} [mine, launder, hack, scan]
 */
export function getTierMult(type, tier) {
  return TIER_MULTS[type][tier] || TIER_MULTS[type][0];
}

/** Types available for purchase — ordered by early-game priority. */
export const BUY_TYPES = ['sniffer', 'brute_node', 'proxy_chain', 'gpu_cluster'];

/** Best default task for each machine type. */
export const DEFAULT_TASK = {
  gpu_cluster: 'MINE',
  proxy_chain: 'LAUNDER',
  brute_node:  'HACK',
  sniffer:     'SCAN',
  balanced:    'MINE',
};

/** Phase 3 tooltip texts. */
export const TOOLTIPS = {
  megacorpBar: 'Breach MEGACORP by dealing more damage than their defenses.\nThey patch and harden every second — act fast.',
  defenses: 'Total defenses = base HP + hardening over time.\nGrows every second — the longer you wait, the harder it gets.',
  patching: 'MEGACORP repairs damage every second.\nAssign a machine to LAUNDER to block patching.',
  upgrade: 'Improve all multipliers for this machine.\nSpecialty stats grow faster than secondary stats.',
};
