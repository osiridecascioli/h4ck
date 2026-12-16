/**
 * MEGACORP HP bar — phase 3 boss health panel.
 * Fixed element (not draggable). Shows damage progress, repair rate, hack effectiveness.
 */
import CONFIG from '../data/config.js';

const P3 = CONFIG.phase3;
const IDX_LAUNDER = 1;

/** Cached DOM refs. */
let elPanel, elFill, elPct, elDmg, elStats, elBreached, elArrow;

/** HP value at last render, for fortify blink detection. */
let prevHp = 0;

/** Build and mount the panel inside #desktop. */
export function initMegacorpDom() {
  elPanel = document.createElement('div');
  elPanel.id = 'megacorp-panel';
  elPanel.className = 'hidden';
  elPanel.innerHTML = `
    <div class="mc-title">🏢 MEGACORP <span id="mc-arrow" class="mc-arrow">↑</span></div>
    <div class="mc-bar-wrap"><div id="mc-fill"></div></div>
    <div id="mc-pct" class="mc-pct">0%</div>
    <div id="mc-dmg" class="mc-dmg">Hacking: 0 / Defenses: 0</div>
    <div id="mc-stats" class="mc-stats">🔧 Patching: 0%  ⚔️ Eff: 0%</div>
    <div id="mc-breached" class="mc-breached hidden">BREACHED</div>
  `.trim();
  document.getElementById('desktop').appendChild(elPanel);

  elFill      = document.getElementById('mc-fill');
  elPct       = document.getElementById('mc-pct');
  elDmg       = document.getElementById('mc-dmg');
  elStats     = document.getElementById('mc-stats');
  elBreached  = document.getElementById('mc-breached');
  elArrow     = document.getElementById('mc-arrow');
}

/**
 * Update the MEGACORP panel. Called every frame from render loop.
 * @param {object} state - Game state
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

  // Damage percentage (capped at 100)
  const pct = mc.hp > 0 ? Math.min(mc.damage / mc.hp * 100, 100) : 0;
  const color = pct < 30 ? '#00e878' : pct < 60 ? '#ffdd00' : pct < 85 ? '#ff7700' : '#ff0040';

  elFill.style.width = `${pct.toFixed(1)}%`;
  elFill.style.background = color;
  elPct.textContent = `${pct.toFixed(1)}%`;
  elPct.style.color = color;
  elDmg.textContent = `Hacking: ${Math.floor(mc.damage)} / Defenses: ${Math.floor(mc.hp)}`;

  // Repair rate: same formula as phase3-tick
  let launderPower = 0;
  for (const m of p3.machines) {
    if (m.task !== 'LAUNDER') continue;
    launderPower += P3.launderReduction * P3.machineTypes[m.type].mult[IDX_LAUNDER];
  }
  const repairRate = P3.baseRepair * Math.max(0, 1 - launderPower);
  const effectiveness = Math.min(p3.vulns * P3.scanBonus, 1.0);

  elStats.textContent =
    `🔧 Patching: ${(repairRate * 100).toFixed(0)}%  ⚔️ Eff: ${(effectiveness * 100).toFixed(0)}%`;

  // Fortify blink: restart animation when hp grows
  if (mc.hp > prevHp) {
    elArrow.classList.remove('mc-arrow-blink');
    void elArrow.offsetWidth; // reflow to restart
    elArrow.classList.add('mc-arrow-blink');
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
