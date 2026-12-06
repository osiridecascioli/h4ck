/**
 * Upgrade definitions and categories — pure data, no logic.
 */

/** Lista upgrade. Ogni livello è acquistabile indipendentemente. */
export const UPGRADE_DEFS = [
  // CPU — Tempo memorizzazione
  { id: 'cpu_v2', category: 'cpu', name: 'CPU v2', desc: 'Memorize +1.5s', cost: 1500 },
  { id: 'cpu_v3', category: 'cpu', name: 'CPU v3', desc: 'Memorize +1.5s', cost: 4000 },
  { id: 'cpu_v4', category: 'cpu', name: 'CPU v4', desc: 'Memorize +2s', cost: 8000 },

  // RAM — Azioni per giorno
  { id: 'ram_v2', category: 'ram', name: 'RAM v2', desc: '+1 action/day', cost: 2000 },
  { id: 'ram_v3', category: 'ram', name: 'RAM v3', desc: '+1 action/day', cost: 5000 },
  { id: 'ram_v4', category: 'ram', name: 'RAM v4', desc: '+2 actions/day', cost: 12000 },

  // Scripts — Automazione
  { id: 'script_v1', category: 'scripts', name: 'Script v1', desc: 'Auto-hack 1 T1/day (50%)', cost: 2500 },
  { id: 'script_v2', category: 'scripts', name: 'Script v2', desc: 'Auto-hack at 100%', cost: 6000 },
  { id: 'script_v3', category: 'scripts', name: 'Script v3', desc: 'Auto-hack 2 targets/day', cost: 14000 },

  // VPN — Detection max
  { id: 'vpn_v1', category: 'vpn', name: 'VPN v1', desc: 'Detection max +2', cost: 3000 },
  { id: 'vpn_v2', category: 'vpn', name: 'VPN v2', desc: 'Detection max +3', cost: 8000 },
  { id: 'vpn_v3', category: 'vpn', name: 'VPN v3', desc: 'Detection max +5', cost: 18000 },

  // Proxy — Riduzione detection
  { id: 'proxy_v1', category: 'proxy', name: 'Proxy v1', desc: 'No daily detection +1', cost: 5000 },
  { id: 'proxy_v2', category: 'proxy', name: 'Proxy v2', desc: 'Detection -1/day', cost: 15000 },

  // Exploit Kit — Vantaggio pattern
  { id: 'exploit_v1', category: 'exploit', name: 'Exploit v1', desc: '1 wrong option marked', cost: 3500 },
  { id: 'exploit_v2', category: 'exploit', name: 'Exploit v2', desc: 'Options reduced by 1', cost: 10000 },

  // Overclock — Combo
  { id: 'overclock_v1', category: 'overclock', name: 'Overclock v1', desc: 'Combo +0.5 per tier', cost: 4000 },
  { id: 'overclock_v2', category: 'overclock', name: 'Overclock v2', desc: 'Combo 5+ = x4.0', cost: 12000 },

  // Scanner — Target nel pool
  { id: 'scanner_v1', category: 'scanner', name: 'Scanner v1', desc: '5th target in pool', cost: 2500 },
  { id: 'scanner_v2', category: 'scanner', name: 'Scanner v2', desc: '6th target in pool', cost: 7000 },
  { id: 'scanner_v3', category: 'scanner', name: 'Scanner v3', desc: '7th target in pool', cost: 16000 },
];

/** Categorie per la RIG upgrade UI. */
export const UPGRADE_CATEGORIES = [
  { id: 'cpu', label: 'CPU', color: '#00e5ff' },
  { id: 'ram', label: 'RAM', color: '#00ff41' },
  { id: 'scripts', label: 'SCRIPTS', color: '#ffdd00' },
  { id: 'vpn', label: 'VPN', color: '#ff8800' },
  { id: 'proxy', label: 'PROXY', color: '#ff0040' },
  { id: 'exploit', label: 'EXPLOIT', color: '#cc44ff' },
  { id: 'overclock', label: 'OVERCLOCK', color: '#ff66aa' },
  { id: 'scanner', label: 'SCANNER', color: '#44ddff' },
];
