/**
 * Report clipboard: genera report testuale e gestisce il bottone DOM.
 */
import { getDetectionMax, UPGRADE_DEFS } from '../systems/upgrades.js';
import { VERSION } from '../version.js';
import { JOB_ICONS } from '../utils/constants.js';

const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSe64WCqslGXRysj9S_RMDZjcoWjtq0keGFgX2nAw94kKmvDyw/viewform?usp=header';
let reportBtn = null;
let formLink = null;

/** Mappa id upgrade → nome leggibile. */
function getUpgradeNameMap() {
  const map = {};
  for (const u of UPGRADE_DEFS()) map[u.id] = u.name;
  return map;
}

/** Raggruppa array per chiave. */
function groupBy(arr, key) {
  const map = {};
  for (const item of arr) {
    const k = item[key];
    if (!map[k]) map[k] = [];
    map[k].push(item);
  }
  return map;
}

/** Formatta sezione Build dal upgradeLog. */
function formatBuild(upgradeLog) {
  if (!upgradeLog || upgradeLog.length === 0) return '  (nessuno)';
  const names = getUpgradeNameMap();
  const byDay = groupBy(upgradeLog, 'day');
  return Object.keys(byDay).sort((a, b) => a - b).map((day) => {
    const items = byDay[day].map((u) => `${names[u.id] || u.id} ($${u.cost})`);
    return `  Day ${day}: ${items.join(', ')}`;
  }).join('\n');
}

/** Formatta sezione Hack log dal hackLog. */
function formatHackLog(hackLog) {
  if (!hackLog || hackLog.length === 0) return '  (nessuno)';
  const byDay = groupBy(hackLog, 'day');
  const symbols = { success: '✓', fail: '✗', skip: '↷' };
  return Object.keys(byDay).sort((a, b) => a - b).map((day) => {
    const items = byDay[day].map((h) => {
      const tier = h.tier ? ` T${h.tier}` : '';
      const icon = h.variant ? (JOB_ICONS[h.variant] || '') : '';
      const prefix = icon ? `${icon} ` : '';
      return `${prefix}${h.job}${tier} ${symbols[h.result] || '?'}`;
    });
    return `  Day ${day}: ${items.join(', ')}`;
  }).join('\n');
}

/**
 * Genera il testo report dalla partita.
 * @param {object} state - Game state
 * @returns {string}
 */
export function buildReport(state) {
  const s = state.stats || {};
  const detMax = getDetectionMax(state.upgrades);

  let esito = 'INCOMPLETO';
  if (state.finaleComplete) esito = 'MEGACORP BREACHED';
  else if (state.gameOver) esito = 'GAME OVER';

  const elapsed = Date.now() - (state.startTime || Date.now());
  const mins = Math.floor(elapsed / 60000);
  const secs = Math.floor((elapsed % 60000) / 1000);
  const playtime = `${mins}m ${secs}s`;

  const lines = [
    `HACK_RIG ${VERSION}`,
    `Tempo: ${playtime} | Giorni: ${state.day} | Soldi: $${s.earned || 0} | Spesi: $${s.spent || 0}`,
    `Hack: ${s.hacked || 0}✓ ${s.failed || 0}✗ ${s.skipped || 0}↷ | Detection: ${state.detection}/${detMax}`,
    `Esito: ${esito}`,
    '',
    'Build:',
    formatBuild(state.upgradeLog),
    '',
    'Hack log:',
    formatHackLog(state.hackLog),
  ];

  return lines.join('\n');
}

/** Mostra il bottone "Copia report" + link Google Form. */
export function showReportButton(state) {
  if (reportBtn) return;

  reportBtn = document.createElement('button');
  reportBtn.textContent = '📋 Copia report';
  reportBtn.style.cssText = [
    'position:absolute', 'bottom:60px', 'right:20px',
    'font-family:monospace', 'font-size:14px', 'padding:8px 16px',
    'background:#111', 'color:#00ff41', 'border:1px solid #00ff41',
    'cursor:pointer', 'z-index:10',
  ].join(';');
  document.body.appendChild(reportBtn);

  reportBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(buildReport(state));
    reportBtn.textContent = '✓ Copiato!';
    setTimeout(() => { if (reportBtn) reportBtn.textContent = '📋 Copia report'; }, 2000);
  });

  // Link al Google Form
  formLink = document.createElement('a');
  formLink.textContent = '📝 Feedback form';
  formLink.href = FORM_URL;
  formLink.target = '_blank';
  formLink.rel = 'noopener';
  formLink.style.cssText = [
    'position:absolute', 'bottom:24px', 'right:20px',
    'font-family:monospace', 'font-size:12px', 'padding:4px 12px',
    'background:#111', 'color:#00e5ff', 'border:1px solid #00e5ff',
    'cursor:pointer', 'z-index:10', 'text-decoration:none',
  ].join(';');
  document.body.appendChild(formLink);
}

/** Nasconde e rimuove il bottone report. */
export function hideReportButton() {
  if (reportBtn) { reportBtn.remove(); reportBtn = null; }
  if (formLink) { formLink.remove(); formLink = null; }
}
