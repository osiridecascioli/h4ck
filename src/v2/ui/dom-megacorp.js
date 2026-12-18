/**
 * MEGACORP panel — phase 3 boss health bar.
 * Shows damage progress, hardening, patching rate, wallet.
 */
import CONFIG from '../data/config.js';
import { getMegacorpRates } from '../phase3-rates.js';
import { getMissingTaskWarnings, getReassignWarning } from '../phase3-tick.js';
import { TOOLTIPS } from '../data/fleet-meta.js';
import { attachTextTip } from './tooltip.js';

const P3 = CONFIG.phase3;
const BASE_HP = P3.megacorp.hp;

let elPanel, elFill, elPct, elInfo, elPatch, elWarn, elWallet, elBreached;
let prevHp = 0;

/** Build and mount the panel inside #desktop (reparented to #dual-bar later). */
export function initMegacorpDom() {
  elPanel = document.createElement('div');
  elPanel.id = 'megacorp-panel';
  elPanel.className = 'hidden';
  elPanel.innerHTML = `
    <div class="mc-row1">
      <span class="mc-label">🏢 MEGACORP</span>
      <div class="mc-bar-wrap"><div id="mc-fill"></div></div>
      <span id="mc-pct" class="mc-pct">0%</span>
      <button id="mc-manual-hack" class="mc-hack-btn" title="Open Zero-Day terminal — manual damage to MEGACORP">⚡ HACK</button>
    </div>
    <div class="mc-row2">
      <span id="mc-info" class="mc-info"></span>
      <span id="mc-patch" class="mc-patch"></span>
      <span id="mc-warn" class="mc-warn"></span>
      <span id="mc-wallet" class="mc-wallet"></span>
    </div>
    <div id="mc-breached" class="mc-breached hidden">BREACHED</div>
  `.trim();
  document.getElementById('desktop').appendChild(elPanel);

  elFill     = document.getElementById('mc-fill');
  elPct      = document.getElementById('mc-pct');
  elInfo     = document.getElementById('mc-info');
  elPatch    = document.getElementById('mc-patch');
  elWallet   = document.getElementById('mc-wallet');
  elWarn      = document.getElementById('mc-warn');
  elBreached  = document.getElementById('mc-breached');

  // Tooltips on persistent elements
  const barWrap = elPanel.querySelector('.mc-bar-wrap');
  if (barWrap) attachTextTip(barWrap, TOOLTIPS.megacorpBar);
  attachTextTip(elInfo, TOOLTIPS.defenses);
  attachTextTip(elPatch, TOOLTIPS.patching);
}

/**
 * Update the MEGACORP panel. Called every frame from render loop.
 * @param {object} state
 */
export function renderMegacorp(state) {
  if (!elPanel) return;

  const isPhase3 = state.phase === 'phase3';
  elPanel.classList.toggle('hidden', !isPhase3);
  if (!isPhase3) return;

  const p3 = state.phase3;
  const mc = p3.megacorp;

  if (mc.breached) {
    renderBreached();
    return;
  }

  // Progress bar
  const pct = mc.hp > 0 ? Math.min(mc.damage / mc.hp * 100, 100) : 0;
  const color = pct < 30 ? '#00e878' : pct < 60 ? '#ffdd00' : pct < 85 ? '#ff7700' : '#ff0040';
  elFill.style.width = `${pct.toFixed(1)}%`;
  elFill.style.background = color;
  elPct.textContent = `${pct.toFixed(1)}%`;
  elPct.style.color = color;

  // Rates
  const { hackRate, patchRate, fortifyRate } = getMegacorpRates(p3);
  const hardening = Math.floor(mc.hp - BASE_HP);

  // Info line: Defenses + hardening rate
  elInfo.textContent =
    `🛡️ ${Math.floor(mc.hp)} (+${fortifyRate}/s)`;

  // Patching indicator
  if (patchRate < 0.01) {
    elPatch.textContent = '🔧 Patching: BLOCKED';
    elPatch.style.color = '#00ff88';
  } else {
    elPatch.textContent = `🔧 Patching: -${Math.round(patchRate)}/s`;
    elPatch.style.color = '#ff7700';
  }

  // Missing-task + reassign warnings (compact, inline in row2)
  const warnings = getMissingTaskWarnings(p3.machines);
  const reassign = getReassignWarning(p3.machines);
  if (reassign) warnings.push(reassign);
  elWarn.textContent = warnings.length ? warnings.join(' · ') : '';

  // Wallet
  elWallet.textContent = `💰 $${Math.floor(state.money).toLocaleString()}`;

  // Fortify blink
  if (mc.hp > prevHp) {
    elPanel.classList.remove('mc-fortify-pulse');
    void elPanel.offsetWidth;
    elPanel.classList.add('mc-fortify-pulse');
    prevHp = mc.hp;
  }
}

/** Breach state: full bar, flash, BREACHED text. */
function renderBreached() {
  elFill.style.width = '100%';
  elFill.style.background = '#ff0040';
  elPct.textContent = '100%';
  elPct.style.color = '#ff0040';
  elBreached.classList.remove('hidden');
  elPanel.classList.add('mc-breached-flash');
}
