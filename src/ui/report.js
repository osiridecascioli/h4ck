/**
 * Report clipboard: genera report testuale e gestisce il bottone DOM.
 */
import { getDetectionMax, UPGRADE_DEFS } from '../systems/upgrades.js';

const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSe64WCqslGXRysj9S_RMDZjcoWjtq0keGFgX2nAw94kKmvDyw/viewform?usp=header';
let reportBtn = null;
let formLink = null;

/**
 * Genera il testo report dalla partita.
 * @param {object} state - Game state
 * @returns {string}
 */
export function buildReport(state) {
  const s = state.stats || {};
  const detMax = getDetectionMax(state.upgrades);
  const defs = UPGRADE_DEFS();
  const build = defs
    .filter((u) => state.upgrades.has(u.id))
    .map((u) => u.name)
    .join(', ') || 'nessuno';

  let esito = 'INCOMPLETO';
  if (state.finaleComplete) esito = 'COMPLETATO';
  else if (state.gameOver) esito = 'GAME OVER';

  return [
    'HACK_RIG v0.1',
    `Giorni: ${state.day} | Soldi: $${s.earned || 0} | Spesi: $${s.spent || 0}`,
    `Hack: ${s.hacked || 0}✓ ${s.failed || 0}✗ ${s.skipped || 0}↷ | Detection: ${state.detection}/${detMax}`,
    `Build: ${build}`,
    `Esito: ${esito}`,
  ].join('\n');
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
