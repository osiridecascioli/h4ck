/**
 * Endgame screen — shown after MEGACORP breach.
 * Brief breach animation, then full report with Play Again + Copy.
 */
import { buildHTML, buildCopyText } from './dom-endgame-html.js';

const BREACH_DELAY_MS = 3000;

let overlayEl = null;

/** Create the overlay element (once, hidden). */
export function initEndgameDom() {
  overlayEl = document.createElement('div');
  overlayEl.id = 'endgame-overlay';
  overlayEl.className = 'hidden';
  document.getElementById('v2-root').appendChild(overlayEl);
}

/**
 * Trigger the endgame sequence.
 * @param {object} state
 */
export function triggerEndgame(state) {
  setTimeout(() => showReport(state), BREACH_DELAY_MS);
}

/** Build and display the report overlay. */
function showReport(state) {
  if (!overlayEl) return;
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = buildHTML(state);
  overlayEl.querySelector('#eg-restart').addEventListener('click', restart);
  overlayEl.querySelector('#eg-copy').addEventListener('click', () => copyReport(state));
  document.addEventListener('keydown', onKey, true);
}

function onKey(e) {
  if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); restart(); }
}

function restart() {
  document.removeEventListener('keydown', onKey, true);
  window.location.reload();
}

/** Copy report to clipboard, flash button text. */
function copyReport(state) {
  const btn = document.getElementById('eg-copy');
  navigator.clipboard.writeText(buildCopyText(state)).then(() => {
    if (btn) { btn.textContent = '✓ COPIED!'; setTimeout(() => { btn.textContent = '📋 COPY REPORT'; }, 1500); }
  }).catch(() => {
    if (btn) btn.textContent = '✗ failed';
  });
}
