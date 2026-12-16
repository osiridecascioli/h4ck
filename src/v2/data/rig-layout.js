/**
 * Rig node layout — column-based, computed dynamically.
 * Each upgrade has a column assignment. Within each column,
 * visible nodes stack top-to-bottom in definition order.
 * No gaps: hidden nodes don't take space.
 *
 * Columns (graph zone only — Network nodes are in the toolbar row):
 *   0: CPU       1: RAM       2: Decoder    3: Miner+Botnet
 *   4: Pipeline  5: VPN       6: Overclock
 */

const PAD = 12;  // margin from container edges
const CW = 124;  // column width (node 110 + 14 gap)
const RH = 66;   // row height (node 56 + 10 gap)

/**
 * Network/toolkit nodes rendered in the toolbar row (above the graph).
 * They are one-shot, have no prerequisites, and unlock job types.
 */
export const TOOLBAR_IDS = ['web', 'dns'];

/** Column assignment per upgrade id (toolbar ids excluded). */
const COL = {
  cpu_1: 0, cpu_2: 0, cpu_3: 0,
  ram_1: 1, ram_2: 1, ram_3: 1,
  decoder_1: 2, decoder_2: 2, decoder_3: 2,
  miner_1: 3, miner_2: 3, miner_3: 3, botnet: 3,
  pipeline_1: 4, pipeline_2: 4,
  vpn_1: 5, vpn_2: 5,
  oc_1: 6, oc_2: 6,
  rack_server: 7,
};

/**
 * Compute positions for visible nodes only.
 * Nodes stack within their column; empty columns are skipped.
 * @param {string[]} visibleIds - ids of visible upgrades (in definition order)
 * @returns {Record<string, {x: number, y: number}>}
 */
export function computeLayout(visibleIds) {
  // Find which columns are used and compact them
  const usedCols = [...new Set(visibleIds.map((id) => COL[id]))].sort((a, b) => a - b);
  const colIndex = new Map(usedCols.map((c, i) => [c, i]));

  // Track row counter per column
  const rowCount = new Map();

  const layout = {};
  for (const id of visibleIds) {
    const col = COL[id];
    const ci = colIndex.get(col);
    const row = rowCount.get(col) || 0;
    rowCount.set(col, row + 1);
    layout[id] = {
      x: PAD + ci * CW,
      y: PAD + row * RH,
    };
  }
  return layout;
}
