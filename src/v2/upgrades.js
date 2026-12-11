/**
 * Upgrade definitions for the darknet_market shop.
 * Each upgrade: id, name, description, cost, category, effect.
 */

/** All purchasable upgrades, in display order. */
export const UPGRADES = [
  // CPU
  { id: 'cpu_1', name: 'CPU i5',   desc: '+3s hack time',     cost: 2500,  cat: 'hardware', key: 'cpu', level: 1 },
  { id: 'cpu_2', name: 'CPU i7',   desc: '+6s hack time',     cost: 8000,  cat: 'hardware', key: 'cpu', level: 2, req: 'cpu_1' },
  { id: 'cpu_3', name: 'Xeon',     desc: '+10s hack time',    cost: 25000, cat: 'hardware', key: 'cpu', level: 3, req: 'cpu_2' },
  // RAM
  { id: 'ram_1', name: '8GB RAM',  desc: 'Unlock Macro v1',   cost: 1000,  cat: 'hardware', key: 'ram', level: 1 },
  { id: 'ram_2', name: '16GB RAM', desc: 'Unlock Cryptominer', cost: 5000,  cat: 'hardware', key: 'ram', level: 2, req: 'ram_1' },
  { id: 'ram_3', name: '64GB RAM', desc: 'Unlock Botnet',     cost: 18000, cat: 'hardware', key: 'ram', level: 3, req: 'ram_2' },
  // Network
  { id: 'web',   name: 'Web access', desc: 'Unlock WEB jobs', cost: 1200,  cat: 'network', key: 'webAccess', flag: true },
  { id: 'dns',   name: 'DNS access', desc: 'Unlock DNS jobs', cost: 3000,  cat: 'network', key: 'dnsAccess', flag: true },
  // Software
  { id: 'macro_1', name: 'Macro v1', desc: 'Bot: 1 sym/3s',  cost: 1500,  cat: 'software', key: 'macro', level: 1, req: 'ram_1' },
  { id: 'macro_2', name: 'Macro v2', desc: 'Bot: 1 sym/2s',  cost: 6000,  cat: 'software', key: 'macro', level: 2, req: 'ram_2' },
  { id: 'macro_3', name: 'Macro v3', desc: 'Bot: 1 sym/1s',  cost: 20000, cat: 'software', key: 'macro', level: 3, req: 'ram_3' },
  { id: 'miner_1', name: 'Cryptominer v1', desc: '$50/s idle',  cost: 2500,  cat: 'software', key: 'cryptominer', level: 1, req: 'ram_2' },
  { id: 'miner_2', name: 'Cryptominer v2', desc: '$150/s idle', cost: 10000, cat: 'software', key: 'cryptominer', level: 2, req: 'miner_1' },
  { id: 'miner_3', name: 'Cryptominer v3', desc: '$400/s idle', cost: 30000, cat: 'software', key: 'cryptominer', level: 3, req: 'miner_2' },
  { id: 'botnet',  name: 'Botnet v1', desc: 'Full auto-hack',  cost: 15000, cat: 'software', key: 'botnet', level: 1, req: 'ram_3' },
  { id: 'vpn_1',   name: 'VPN v1', desc: 'Reward +20%',       cost: 4000,  cat: 'software', key: 'vpn', level: 1 },
  { id: 'vpn_2',   name: 'VPN v2', desc: 'Reward +40%',       cost: 12000, cat: 'software', key: 'vpn', level: 2, req: 'vpn_1' },
  { id: 'decoder',  name: 'Decoder', desc: '-1 symbol/hack',   cost: 3500,  cat: 'software', key: 'decoder', level: 1 },
  { id: 'oc_1',    name: 'Overclock v1', desc: 'Auto 50% faster', cost: 7000,  cat: 'software', key: 'overclock', level: 1 },
  { id: 'oc_2',    name: 'Overclock v2', desc: 'Auto 100% faster', cost: 22000, cat: 'software', key: 'overclock', level: 2, req: 'oc_1' },
];

/**
 * Check if an upgrade is already owned.
 * @param {object} upgrades - state.upgrades
 * @param {object} upg - upgrade definition
 * @returns {boolean}
 */
export function isOwned(upgrades, upg) {
  if (upg.flag) return !!upgrades[upg.key];
  return upgrades[upg.key] >= upg.level;
}

/**
 * Check if prerequisite is met.
 * @param {object} upgrades
 * @param {object} upg
 * @returns {boolean}
 */
export function reqMet(upgrades, upg) {
  if (!upg.req) return true;
  const req = UPGRADES.find((u) => u.id === upg.req);
  if (!req) return true;
  return isOwned(upgrades, req);
}

/**
 * Get the display status of an upgrade.
 * @param {object} upgrades
 * @param {number} money
 * @param {object} upg
 * @returns {'owned'|'available'|'locked'|'expensive'}
 */
export function getUpgradeStatus(upgrades, money, upg) {
  if (isOwned(upgrades, upg)) return 'owned';
  if (!reqMet(upgrades, upg)) return 'locked';
  if (money >= upg.cost) return 'available';
  return 'expensive';
}

/**
 * Purchase an upgrade (mutates state).
 * @param {object} state
 * @param {object} upg
 * @returns {boolean} true if purchased
 */
export function buyUpgrade(state, upg) {
  if (isOwned(state.upgrades, upg)) return false;
  if (!reqMet(state.upgrades, upg)) return false;
  if (state.money < upg.cost) return false;
  state.money -= upg.cost;
  if (upg.flag) {
    state.upgrades[upg.key] = true;
  } else {
    state.upgrades[upg.key] = upg.level;
  }
  return true;
}
