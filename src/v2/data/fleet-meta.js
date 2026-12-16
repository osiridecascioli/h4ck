/**
 * Fleet Manager metadata — labels, icons, tooltips.
 */

/** Task display metadata. */
export const TASK_META = {
  MINE:    { icon: '⛏️',  cls: 'task-mine',    tip: 'Mine — generates money each tick' },
  LAUNDER: { icon: '🧹', cls: 'task-launder', tip: 'Launder — blocks MEGACORP patching' },
  HACK:    { icon: '⚔️',  cls: 'task-hack',    tip: 'Hack — damages MEGACORP (needs vulns from SCAN)' },
  SCAN:    { icon: '🔍', cls: 'task-scan',    tip: 'Scan — finds vulnerabilities (required for hacking)' },
};

/** Task cycle order. */
export const TASKS = ['MINE', 'LAUNDER', 'HACK', 'SCAN'];

/** Machine type display metadata. */
export const TYPE_META = {
  balanced:    { label: 'Balanced',    icon: '🖥️', tip: 'Jack of all trades — 1x everything' },
  gpu_cluster: { label: 'GPU Cluster', icon: '⚡', tip: 'Mining specialist — MINE 2x, HACK 0.5x' },
  proxy_chain: { label: 'Proxy Chain', icon: '🔗', tip: 'Laundering specialist — LAUNDER 2x, SCAN 0.5x' },
  brute_node:  { label: 'Brute Node',  icon: '🔨', tip: 'Attack specialist — HACK 2x, MINE 0.5x' },
  sniffer:     { label: 'Sniffer',     icon: '📡', tip: 'Recon specialist — SCAN 2x, HACK 0.5x' },
};

/** Types available for purchase (not balanced — that's node-01 only). */
export const BUY_TYPES = ['gpu_cluster', 'proxy_chain', 'brute_node', 'sniffer'];

/** Best default task for each machine type. */
export const DEFAULT_TASK = {
  gpu_cluster: 'MINE',
  proxy_chain: 'LAUNDER',
  brute_node:  'HACK',
  sniffer:     'SCAN',
  balanced:    'MINE',
};
