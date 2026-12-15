/**
 * Centralized upgrade definitions — single source of truth.
 * Shop, tooltips, and game logic all read from here.
 */

/**
 * All purchasable upgrades in display order.
 * @type {Array<{
 *   id: string, category: string, icon: string, name: string,
 *   cost: number, desc: string, tooltipDesc: string,
 *   requires?: string, key: string, level?: number, flag?: boolean,
 *   day?: number
 * }>}
 */
export const UPGRADES = [
  // === Hardware ===
  // CPU
  { id: 'cpu_1', category: 'hardware', icon: '🖥️', name: 'i5-13600K 14-Core', short: 'CPU i5',
    cost: 2500, desc: '+3s hack time', tooltipDesc: 'Increases hack session from 10s to 13s.',
    key: 'cpu', level: 1, day: 2 },
  { id: 'cpu_2', category: 'hardware', icon: '🖥️', name: 'i7-14700K 20-Core', short: 'CPU i7',
    cost: 8000, desc: '+6s hack time', tooltipDesc: 'Increases hack session from 13s to 16s.',
    key: 'cpu', level: 2, requires: 'cpu_1', day: 2 },
  { id: 'cpu_3', category: 'hardware', icon: '🖥️', name: 'i9-14900K 24-Core', short: 'CPU i9',
    cost: 25000, desc: '+10s hack time', tooltipDesc: 'Increases hack session from 16s to 20s.',
    key: 'cpu', level: 3, requires: 'cpu_2', day: 2 },
  // RAM
  { id: 'ram_1', category: 'hardware', icon: '💾', name: '8GB DDR4 3200MHz', short: 'RAM 8GB',
    cost: 1000, desc: 'Unlock Decoder v1', tooltipDesc: 'Prerequisite for Decoder v1 and other software.',
    key: 'ram', level: 1, day: 2 },
  { id: 'ram_2', category: 'hardware', icon: '💾', name: '16GB DDR5 5600MHz', short: 'RAM 16GB',
    cost: 5000, desc: 'Unlock Cryptominer', tooltipDesc: 'Prerequisite for Decoder v2 and Cryptominer v1.',
    key: 'ram', level: 2, requires: 'ram_1', day: 2 },
  { id: 'ram_3', category: 'hardware', icon: '💾', name: '64GB DDR5 6400MHz', short: 'RAM 64GB',
    cost: 18000, desc: 'Unlock Botnet', tooltipDesc: 'Prerequisite for Decoder v3 and Botnet.',
    key: 'ram', level: 3, requires: 'ram_2', day: 2 },

  // === Network ===
  { id: 'web', category: 'network', icon: '🌐', name: 'HTTP Exploit Kit', short: 'HTTP Kit',
    cost: 1200, desc: 'Unlock WEB jobs', tooltipDesc: 'Adds WEB servers to the job pool ($300-$680 per hack).',
    key: 'webAccess', flag: true, day: 3 },
  { id: 'dns', category: 'network', icon: '🌐', name: 'DNS Spoof Toolkit', short: 'DNS Spoof',
    cost: 3000, desc: 'Unlock DNS jobs', tooltipDesc: 'Adds DNS servers to the job pool ($610-$1130 per hack).',
    key: 'dnsAccess', flag: true, day: 4 },

  // === Software ===
  // Decoder (replaces old Macro — removes symbols from sequences)
  { id: 'decoder_1', category: 'software', icon: '🔓', name: 'Decoder v1', short: 'Decoder v1',
    cost: 1500, desc: 'Disables % — 3 symbols only', tooltipDesc: 'Removes % from all sequences. Only #, @, $ ever appear.',
    key: 'decoder', level: 1, requires: 'ram_1' },
  { id: 'decoder_2', category: 'software', icon: '🔓', name: 'Decoder v2', short: 'Decoder v2',
    cost: 6000, desc: 'Disables $% — 2 symbols only', tooltipDesc: 'Removes $ and % from all sequences. Only # and @ ever appear.',
    key: 'decoder', level: 2, requires: 'ram_2' },
  { id: 'decoder_3', category: 'software', icon: '🔓', name: 'Decoder v3', short: 'Decoder v3',
    cost: 20000, desc: 'Highlights correct key', tooltipDesc: 'Same as v2, plus the correct button glows cyan. Pure reaction — no reading.',
    key: 'decoder', level: 3, requires: 'ram_3' },
  // Cryptominer
  { id: 'miner_1', category: 'software', icon: '⛏️', name: 'Cryptominer v1', short: 'Miner v1',
    cost: 2500, desc: '$200/s idle', tooltipDesc: 'Earns $200/s passively while on the desktop.',
    key: 'cryptominer', level: 1, requires: 'ram_2' },
  { id: 'miner_2', category: 'software', icon: '⛏️', name: 'Cryptominer v2', short: 'Miner v2',
    cost: 10000, desc: '$600/s idle', tooltipDesc: 'Earns $600/s passively while on the desktop.',
    key: 'cryptominer', level: 2, requires: 'miner_1' },
  { id: 'miner_3', category: 'software', icon: '⛏️', name: 'Cryptominer v3', short: 'Miner v3',
    cost: 30000, desc: '$1500/s idle', tooltipDesc: 'Earns $1,500/s passively while on the desktop.',
    key: 'cryptominer', level: 3, requires: 'miner_2' },
  // Botnet
  { id: 'botnet', category: 'software', icon: '👾', name: 'Botnet v1', short: 'Botnet',
    cost: 15000, desc: 'Passive hack ops', tooltipDesc: 'Runs hack operations in the background — no input needed.',
    key: 'botnet', level: 1, requires: 'ram_3' },
  // VPN
  { id: 'vpn_1', category: 'software', icon: '🔒', name: 'VPN v1', short: 'VPN v1',
    cost: 4000, desc: 'Reward +20%', tooltipDesc: 'All hack rewards increased by 20%.',
    key: 'vpn', level: 1, day: 4 },
  { id: 'vpn_2', category: 'software', icon: '🔒', name: 'VPN v2', short: 'VPN v2',
    cost: 12000, desc: 'Reward +40%', tooltipDesc: 'All hack rewards increased by 40%.',
    key: 'vpn', level: 2, requires: 'vpn_1', day: 4 },
  // Overclock
  { id: 'oc_1', category: 'software', icon: '⚡', name: 'Overclock v1', short: 'OC v1',
    cost: 7000, desc: 'Cryptominer 50% faster', tooltipDesc: 'Cryptominer runs 50% faster.',
    key: 'overclock', level: 1, requires: 'miner_1' },
  { id: 'oc_2', category: 'software', icon: '⚡', name: 'Overclock v2', short: 'OC v2',
    cost: 22000, desc: 'Cryptominer 100% faster', tooltipDesc: 'Cryptominer runs 100% faster.',
    key: 'overclock', level: 2, requires: 'oc_1' },
  // === Endgame ===
  { id: 'rack_server', category: 'hardware', icon: '🗄️', name: 'Rack Server', short: 'Rack',
    cost: 150000, desc: 'Second node', tooltipDesc: 'Deploy a second machine. The real operation begins.',
    key: 'rack_server', level: 1, flag: true, requires: 'botnet' },
];
