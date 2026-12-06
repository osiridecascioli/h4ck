/**
 * Upgrade definitions and categories — pure data, no logic.
 */

/** Lista upgrade. short = testo card, desc = tooltip esteso. */
export const UPGRADE_DEFS = [
  // CPU — Tempo memorizzazione
  { id: 'cpu_v2', category: 'cpu', name: 'CPU v2', short: '+1.5s memorize',
    desc: 'Tempo di memorizzazione pattern +1.5 secondi', cost: 1500 },
  { id: 'cpu_v3', category: 'cpu', name: 'CPU v3', short: '+1.5s memorize',
    desc: 'Altro +1.5s di tempo memorizzazione (tot +3s)', cost: 4000 },
  { id: 'cpu_v4', category: 'cpu', name: 'CPU v4', short: '+2s memorize',
    desc: 'Ancora +2s di tempo memorizzazione (tot +5s)', cost: 8000 },

  // RAM — Azioni per giorno
  { id: 'ram_v2', category: 'ram', name: 'RAM v2', short: '+1 action',
    desc: '+1 azione al giorno (totale 4)', cost: 2000 },
  { id: 'ram_v3', category: 'ram', name: 'RAM v3', short: '+1 action',
    desc: '+1 azione al giorno (totale 5)', cost: 5000 },
  { id: 'ram_v4', category: 'ram', name: 'RAM v4', short: '+2 actions',
    desc: '+2 azioni al giorno (totale 7)', cost: 12000 },

  // Scripts — Automazione
  { id: 'script_v1', category: 'scripts', name: 'Script v1', short: '1 auto-hack',
    desc: 'Auto-hack 1 target T1 al giorno al 50% reward', cost: 2500 },
  { id: 'script_v2', category: 'scripts', name: 'Script v2', short: '100% reward',
    desc: 'Auto-hack paga il 100% del reward', cost: 6000 },
  { id: 'script_v3', category: 'scripts', name: 'Script v3', short: '2 auto-hack',
    desc: 'Auto-hack su 2 target al giorno', cost: 14000 },

  // VPN — Detection max
  { id: 'vpn_v1', category: 'vpn', name: 'VPN v1', short: 'DET max +2',
    desc: 'Detection massima +2 (totale 7)', cost: 3000 },
  { id: 'vpn_v2', category: 'vpn', name: 'VPN v2', short: 'DET max +3',
    desc: 'Detection massima +3 (totale 10)', cost: 8000 },
  { id: 'vpn_v3', category: 'vpn', name: 'VPN v3', short: 'DET max +5',
    desc: 'Detection massima +5 (totale 15)', cost: 18000 },

  // Proxy — Riduzione detection
  { id: 'proxy_v1', category: 'proxy', name: 'Proxy v1', short: 'DET +0/day',
    desc: 'Blocca la detection giornaliera (+0 invece di +1)', cost: 5000 },
  { id: 'proxy_v2', category: 'proxy', name: 'Proxy v2', short: 'DET -1/day',
    desc: 'Detection si riduce di 1 ogni giorno dispari', cost: 15000 },

  // Exploit Kit — Vantaggio pattern
  { id: 'exploit_v1', category: 'exploit', name: 'Exploit v1', short: '1 marked ✗',
    desc: '1 opzione sbagliata evidenziata in rosso', cost: 3500 },
  { id: 'exploit_v2', category: 'exploit', name: 'Exploit v2', short: '-1 option',
    desc: '1 opzione sbagliata rimossa dalle scelte', cost: 10000 },

  // Overclock — Combo
  { id: 'overclock_v1', category: 'overclock', name: 'OC v1', short: '+0.5 combo',
    desc: 'Combo multiplier +0.5 per livello', cost: 4000 },
  { id: 'overclock_v2', category: 'overclock', name: 'OC v2', short: 'x4.0 max',
    desc: 'Combo 5+ raggiunge x4.0 (invece di x3.0)', cost: 12000 },

  // Scanner — Target nel pool
  { id: 'scanner_v1', category: 'scanner', name: 'Scanner v1', short: '5 targets',
    desc: '5 target nel pool giornaliero (base 4)', cost: 2500 },
  { id: 'scanner_v2', category: 'scanner', name: 'Scanner v2', short: '6 targets',
    desc: '6 target nel pool giornaliero', cost: 7000 },
  { id: 'scanner_v3', category: 'scanner', name: 'Scanner v3', short: '7 targets',
    desc: '7 target nel pool giornaliero', cost: 16000 },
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
