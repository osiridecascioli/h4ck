/**
 * Phase 2 completion report — shown when RACK_SERVER is purchased.
 * Full-screen overlay, terminal style matching the boot splash.
 */
import { getReport } from '../data/run-log-report.js';
import { getStats } from '../data/run-log.js';

let overlayEl = null;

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
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = buildHTML(state);

  overlayEl.querySelector('#p2-copy').addEventListener('click', (e) => {
    e.stopPropagation();
    copyReport(state);
  });
  overlayEl.querySelector('#p2-restart').addEventListener('click', restart);
  overlayEl.addEventListener('click', onOverlayClick);
  document.addEventListener('keydown', onKey, true); // capture phase
}

function onOverlayClick(e) {
  const id = e.target.id;
  if (id === 'p2-copy' || id === 'p2-restart') return;
  if (e.target.classList.contains('p2-form-link')) return;
  restart();
}

function onKey(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    e.stopPropagation();
    restart();
  }
}

function restart() {
  document.removeEventListener('keydown', onKey, true);
  if (overlayEl) {
    overlayEl.removeEventListener('click', onOverlayClick);
    overlayEl.classList.add('hidden');
  }
  window.location.reload();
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
      <button id="p2-restart" class="p2-restart-btn">&gt; PRESS ENTER TO RESTART_</button>
      <button id="p2-copy" class="p2-copy-btn">📋 Copy report</button>
      <a
        class="p2-form-link"
        href="https://docs.google.com/forms/d/e/1FAIpQLSe64WCqslGXRysj9S_RMDZjcoWjtq0keGFgX2nAw94kKmvDyw/viewform?usp=header"
        target="_blank"
        rel="noopener noreferrer"
      >📋 Fill out the playtest survey</a>
      <div class="p2-form-hint">Paste the copied report in the last question</div>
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
