/**
 * Rig node positions (px offsets inside the rig-graph container).
 * Node size: 110×56. Arranged as a dependency graph.
 *
 * Layout (5 columns × variable rows):
 *   Col 0     Col 1     Col 2     Col 3     Col 4
 *   CPU v1 ── CPU v2 ── CPU v3
 *   RAM v1 ── RAM v2 ── RAM v3
 *     │         │         │
 *   Dec v1    Dec v2    Dec v3    Botnet
 *             Miner1    Min v2    Min v3
 *   HTTP      DNS
 *   VPN v1    OC v1
 *   VPN v2    OC v2
 */

const CW = 124; // column width (node 110 + 14 gap)
const RH = 66;  // row height (node 56 + 10 gap)

/** @type {Record<string, {x: number, y: number}>} */
export const RIG_LAYOUT = {
  // Row 0: CPU chain
  cpu_1:     { x: 0 * CW, y: 0 * RH },
  cpu_2:     { x: 1 * CW, y: 0 * RH },
  cpu_3:     { x: 2 * CW, y: 0 * RH },
  // Row 1: RAM chain
  ram_1:     { x: 0 * CW, y: 1 * RH },
  ram_2:     { x: 1 * CW, y: 1 * RH },
  ram_3:     { x: 2 * CW, y: 1 * RH },
  // Row 2: Decoder chain (hangs off RAM)
  decoder_1: { x: 0 * CW, y: 2 * RH },
  decoder_2: { x: 1 * CW, y: 2 * RH },
  decoder_3: { x: 2 * CW, y: 2 * RH },
  // Row 2-3: Botnet (off RAM v3), Miner chain (off RAM v2)
  botnet:    { x: 3 * CW, y: 2 * RH },
  miner_1:   { x: 1 * CW, y: 3 * RH },
  miner_2:   { x: 2 * CW, y: 3 * RH },
  miner_3:   { x: 3 * CW, y: 3 * RH },
  // Row 4: Network
  web:       { x: 0 * CW, y: 4 * RH },
  dns:       { x: 1 * CW, y: 4 * RH },
  // Row 5-6: VPN + Overclock
  vpn_1:     { x: 0 * CW, y: 5 * RH },
  oc_1:      { x: 1 * CW, y: 5 * RH },
  vpn_2:     { x: 0 * CW, y: 6 * RH },
  oc_2:      { x: 1 * CW, y: 6 * RH },
};
