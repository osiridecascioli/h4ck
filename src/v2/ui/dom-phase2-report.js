/**
 * Phase 2 completion report — shown when RACK_SERVER is purchased.
 * Full-screen overlay, terminal style matching the boot splash.
 */
import { getReport, getStats } from '../data/run-log.js';
import { resetGame } from './dom-admin.js';

let overlayEl = null;
let stateRef = null;

/** Create overlay element (once). */
export function initPhase2Report() {
  overlayEl = document.createElement('div');
  overlayEl.id = 'phase2-report';
  overlayEl.className = 'hidden';
  document.getElementById('v2-root').appendChild(overlayEl);
}

/**
 * Show the phase 2 completion report.
 * @param {object} state
 */
export function showPhase2Report(state) {
  if (!overlayEl) return;
  stateRef = state;
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = buildHTML(state);

  overlayEl.querySelector('#p2-copy').addEventListener('click', (e) => {
    e.stopPropagation();
    copyReport(state);
  });
  overlayEl.addEventListener('click', onOverlayClick);
  document.addEventListener('keydown', onKey, true); // capture phase
}

function onOverlayClick(e) {
  if (e.target.id === 'p2-copy') return; // copy button handles itself
  dismiss();
}

function onKey(e) {
  if (!stateRef) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    e.stopPropagation();
    dismiss();
  }
}

function dismiss() {
  document.removeEventListener('keydown', onKey, true);
  if (overlayEl) {
    overlayEl.removeEventListener('click', onOverlayClick);
    overlayEl.classList.add('hidden');
  }
  const s = stateRef;
  stateRef = null;
  if (s) resetGame(s);
}

function buildHTML(state) {
  const stats = getStats(state);
  const fmt = (n) => Math.max(0, n).toLocaleString();

  return `
    <div class="p2-content">
      <div class="p2-lines">
        <div class="p2-line">&gt; PHASE 2 COMPLETE</div>
        <div class="p2-line">&gt; RACK SERVER DEPLOYED</div>
        <div class="p2-spacer"></div>
        <div class="p2-stat">Days:           <span>${state.day}</span></div>
        <div class="p2-stat">Money earned:   <span>$${fmt(stats.earned)}</span></div>
        <div class="p2-stat">Money spent:    <span>$${fmt(stats.spent)}</span></div>
        <div class="p2-stat">Hacks:          <span>${stats.hacks}</span></div>
        <div class="p2-stat">Crypto mined:   <span>$${fmt(stats.crypto)}</span></div>
        <div class="p2-spacer"></div>
        <div class="p2-quote">(The corporation won't hack itself.</div>
        <div class="p2-quote">&nbsp;...do you feel ready to run on the blade?)</div>
      </div>
      <div class="p2-prompt">&gt; PRESS ENTER TO RESTART_</div>
      <button id="p2-copy" class="p2-copy-btn">📋 Copy report</button>
    </div>
  `;
}

function copyReport(state) {
  const text = getReport(state);
  const btn = document.getElementById('p2-copy');
  navigator.clipboard.writeText(text).then(() => {
    if (btn) { btn.textContent = '✓ COPIED'; setTimeout(() => { btn.textContent = '📋 Copy report'; }, 2000); }
  }).catch(() => {
    if (btn) btn.textContent = '✗ failed';
  });
}
