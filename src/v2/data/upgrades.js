/**
 * Centralized upgrade definitions — single source of truth.
 * Numeric fields (cost, level, requires, day, flag, key) come from CONFIG.
 * Display fields (category, icon, name, short, desc, tooltipDesc) stay here.
 */
import CONFIG from './config.js';

/** Display-only metadata per upgrade id. */
const DISPLAY = {
  cpu_1:      { category: 'hardware', icon: '🖥️', name: 'i5-13600K 14-Core', short: 'CPU i5',      desc: '+3s hack time',           tooltipDesc: 'Increases hack session from 10s to 13s.' },
  cpu_2:      { category: 'hardware', icon: '🖥️', name: 'i7-14700K 20-Core', short: 'CPU i7',      desc: '+6s hack time',           tooltipDesc: 'Increases hack session from 13s to 16s.' },
  cpu_3:      { category: 'hardware', icon: '🖥️', name: 'i9-14900K 24-Core', short: 'CPU i9',      desc: '+10s hack time',          tooltipDesc: 'Increases hack session from 16s to 20s.' },
  ram_1:      { category: 'hardware', icon: '💾', name: '8GB DDR4 3200MHz',  short: 'RAM 8GB',     desc: 'Unlock Decoder v1',       tooltipDesc: 'Prerequisite for Decoder v1 and other software.' },
  ram_2:      { category: 'hardware', icon: '💾', name: '16GB DDR5 5600MHz', short: 'RAM 16GB',    desc: 'Unlock Cryptominer',      tooltipDesc: 'Prerequisite for Decoder v2 and Cryptominer v1.' },
  ram_3:      { category: 'hardware', icon: '💾', name: '64GB DDR5 6400MHz', short: 'RAM 64GB',    desc: 'Unlock Botnet',           tooltipDesc: 'Prerequisite for Decoder v3 and Botnet.' },
  web:        { category: 'network',  icon: '🌐', name: 'HTTP Exploit Kit',  short: 'HTTP Kit',    desc: 'Unlock WEB jobs',         tooltipDesc: 'Adds WEB servers to the job pool ($300-$680 per hack).' },
  dns:        { category: 'network',  icon: '🌐', name: 'DNS Spoof Toolkit', short: 'DNS Spoof',   desc: 'Unlock DNS jobs',         tooltipDesc: 'Adds DNS servers to the job pool ($610-$1130 per hack).' },
  pipeline_1: { category: 'software', icon: '🔗', name: 'Pipeline v1',       short: 'Pipeline v1', desc: 'Combo up to x2.5',        tooltipDesc: 'Optimized attack pipeline. Max combo x2.5.' },
  pipeline_2: { category: 'software', icon: '🔗', name: 'Pipeline v2',       short: 'Pipeline v2', desc: 'Combo up to x3.0',        tooltipDesc: 'Full pipeline. Maximum chain efficiency x3.0.' },
  decoder_1:  { category: 'software', icon: '🔓', name: 'Decoder v1',        short: 'Decoder v1',  desc: 'Disables % — 3 symbols',  tooltipDesc: 'Removes % from all sequences. Only #, @, $ ever appear.' },
  decoder_2:  { category: 'software', icon: '🔓', name: 'Decoder v2',        short: 'Decoder v2',  desc: 'Disables $% — 2 symbols', tooltipDesc: 'Removes $ and % from all sequences. Only # and @ ever appear.' },
  decoder_3:  { category: 'software', icon: '🔓', name: 'Decoder v3',        short: 'Decoder v3',  desc: 'Highlights correct key',  tooltipDesc: 'Same as v2, plus the correct button glows cyan. Pure reaction — no reading.' },
  miner_1:    { category: 'software', icon: '⛏️', name: 'Cryptominer v1',    short: 'Miner v1',    desc: '$80/s always',            tooltipDesc: 'Earns $80/s while window is open — during hacks too.' },
  miner_2:    { category: 'software', icon: '⛏️', name: 'Cryptominer v2',    short: 'Miner v2',    desc: '$250/s always',           tooltipDesc: 'Earns $250/s while window is open — during hacks too.' },
  miner_3:    { category: 'software', icon: '⛏️', name: 'Cryptominer v3',    short: 'Miner v3',    desc: '$600/s always',           tooltipDesc: 'Earns $600/s while window is open — during hacks too.' },
  botnet:     { category: 'software', icon: '👾', name: 'Botnet v1',         short: 'Botnet',      desc: 'Passive hack ops',        tooltipDesc: 'Runs hack operations in the background — no input needed.' },
  vpn_1:      { category: 'software', icon: '🔒', name: 'VPN v1',            short: 'VPN v1',      desc: 'Reward +20%',             tooltipDesc: 'All hack rewards increased by 20%.' },
  vpn_2:      { category: 'software', icon: '🔒', name: 'VPN v2',            short: 'VPN v2',      desc: 'Reward +40%',             tooltipDesc: 'All hack rewards increased by 40%.' },
  oc_1:       { category: 'software', icon: '⚡', name: 'Overclock v1',      short: 'OC v1',       desc: 'Cryptominer 50% faster',  tooltipDesc: 'Cryptominer runs 50% faster.' },
  oc_2:       { category: 'software', icon: '⚡', name: 'Overclock v2',      short: 'OC v2',       desc: 'Cryptominer 100% faster', tooltipDesc: 'Cryptominer runs 100% faster.' },
  rack_server:{ category: 'hardware', icon: '🗄️', name: 'Rack Server',       short: 'Rack',        desc: 'Second node',             tooltipDesc: 'Deploy a second machine. The real operation begins.' },
};

/**
 * All purchasable upgrades in display order.
 * Numeric fields from CONFIG; display fields from DISPLAY map above.
 * @type {Array<{id: string, category: string, icon: string, name: string,
 *   cost: number, desc: string, tooltipDesc: string,
 *   requires?: string, key: string, level?: number, flag?: boolean, day?: number}>}
 */
export const UPGRADES = CONFIG.phase12.upgrades.map((cfg) => ({
  ...DISPLAY[cfg.id],
  ...cfg,
}));
