/**
 * Upgrade definitions and categories — pure data, no logic.
 * Costs are loaded from game-config.json via getConfig().
 */
import { getConfig } from '../config/config.js';

/** Definizioni statiche (name, short — gergo di gioco, non tradotti). */
const DEFS_STATIC = [
  { id: 'decoder_v2', category: 'decoder', name: 'Decoder v2', short: '+1.5s memorize' },
  { id: 'decoder_v3', category: 'decoder', name: 'Decoder v3', short: '+1.5s memorize' },
  { id: 'decoder_v4', category: 'decoder', name: 'Decoder v4', short: '+2s memorize' },
  { id: 'ram_v2', category: 'ram', name: 'RAM 16GB', short: '+1 action' },
  { id: 'ram_v3', category: 'ram', name: 'RAM 32GB', short: '+1 action' },
  { id: 'ram_v4', category: 'ram', name: 'RAM 64GB', short: '+2 actions' },
  { id: 'script_v1', category: 'scripts', name: 'Script v1', short: '1 auto-hack' },
  { id: 'script_v2', category: 'scripts', name: 'Script v2', short: '100% reward' },
  { id: 'script_v3', category: 'scripts', name: 'Script v3', short: '2 auto-hack' },
  { id: 'vpn_v1', category: 'vpn', name: 'VPN v1', short: 'DET max +2' },
  { id: 'vpn_v2', category: 'vpn', name: 'VPN v2', short: 'DET max +3' },
  { id: 'vpn_v3', category: 'vpn', name: 'VPN v3', short: 'DET max +5' },
  { id: 'proxy_v1', category: 'proxy', name: 'Proxy v1', short: 'DET blocked' },
  { id: 'proxy_v2', category: 'proxy', name: 'Proxy v2', short: 'DET -1/day' },
  { id: 'exploit_v1', category: 'exploit', name: 'Exploit v1', short: '1 marked ✗' },
  { id: 'exploit_v2', category: 'exploit', name: 'Exploit v2', short: '-1 option' },
  { id: 'overclock_v1', category: 'overclock', name: 'OC v1', short: '+0.5 combo' },
  { id: 'overclock_v2', category: 'overclock', name: 'OC v2', short: '+0.5 combo' },
  { id: 'scanner_v1', category: 'scanner', name: 'Scanner v1', short: '5 targets' },
  { id: 'scanner_v2', category: 'scanner', name: 'Scanner v2', short: '6 targets' },
  { id: 'scanner_v3', category: 'scanner', name: 'Scanner v3', short: '7 targets' },
];

/** Lista upgrade con costi dal config (lazy — calcolata al primo accesso). */
let _cached = null;
export function getUpgradeDefs() {
  if (!_cached) {
    _cached = DEFS_STATIC.map((d) => ({
      ...d,
      cost: getConfig().upgrades[d.id].cost,
    }));
  }
  return _cached;
}

/** Categorie per la RIG upgrade UI. */
export const UPGRADE_CATEGORIES = [
  { id: 'decoder', label: 'DECODER', color: '#00e5ff' },
  { id: 'ram', label: 'RAM', color: '#00ff41' },
  { id: 'scripts', label: 'SCRIPTS', color: '#ffdd00' },
  { id: 'vpn', label: 'VPN', color: '#ff8800' },
  { id: 'proxy', label: 'PROXY', color: '#ff0040' },
  { id: 'exploit', label: 'EXPLOIT', color: '#cc44ff' },
  { id: 'overclock', label: 'OVERCLOCK', color: '#ff66aa' },
  { id: 'scanner', label: 'SCANNER', color: '#44ddff' },
];
