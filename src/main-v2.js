/**
 * Entry point for v2 (incremental rhythm-hack, DOM-based UI).
 * Default entry point (v2). V1 available via ?v1.
 */
import { createStateV2 } from './v2/state.js';
import { updateV2, renderV2 } from './v2/game.js';
import { initInputV2 } from './v2/input.js';
import { initDomRefs } from './v2/ui/dom-render.js';
import { initSplashDom } from './v2/ui/dom-splash.js';
import { initTickerDom } from './v2/ui/dom-ticker.js';
import { initAdminDom } from './v2/ui/dom-admin.js';
import { initRigDom } from './v2/ui/dom-rig.js';
import { initMinerDom } from './v2/ui/dom-miner.js';
import { initBotnetDom } from './v2/ui/dom-botnet.js';
import { initTaskbarDom } from './v2/ui/dom-taskbar.js';
import { initJobsDom } from './v2/ui/dom-jobs.js';
import { initTooltip } from './v2/ui/tooltip.js';
import { initRebootDom } from './v2/ui/dom-reboot.js';
import { initPhase2Report } from './v2/ui/dom-phase2-report.js';
import { initSplashP3Dom } from './v2/ui/dom-splash-p3.js';
import { initEndgameDom } from './v2/ui/dom-endgame.js';
import { initDragDom } from './v2/ui/dom-drag.js';
import { initFleetDom } from './v2/ui/dom-fleet.js';
import { initMegacorpDom } from './v2/ui/dom-megacorp.js';
import { initFeedDom } from './v2/ui/dom-feed.js';
import { initDetailDom } from './v2/ui/dom-detail.js';
import { initManualHackDom } from './v2/ui/dom-manual-hack.js';

// Hide canvas and loader, show DOM root
const canvas = document.getElementById('game');
if (canvas) canvas.style.display = 'none';
const loader = document.getElementById('loader');
if (loader) loader.style.display = 'none';
const root = document.getElementById('v2-root');
root.style.display = 'block';

// Responsive scaling — center #v2-root and scale to fit viewport
function resizeRoot() {
  const baseW = 1280;
  const baseH = 720;
  const scale = Math.min(
    window.innerWidth / baseW,
    window.innerHeight / baseH,
  );
  root.style.position = 'absolute';
  root.style.top = '50%';
  root.style.left = '50%';
  root.style.transform = `translate(-50%, -50%) scale(${scale})`;
  root.style.transformOrigin = 'center center';
}
resizeRoot();
window.addEventListener('resize', resizeRoot);

// Create state and init DOM
const state = createStateV2();
initDomRefs();
initSplashDom();
initTickerDom();
initAdminDom(state);
initRigDom();
initMinerDom();
initBotnetDom();
initTaskbarDom(state);
initJobsDom();
initTooltip();
initRebootDom();
initPhase2Report();
initSplashP3Dom();
initEndgameDom();
initFleetDom(state);
initDetailDom(state);
initMegacorpDom();
initManualHackDom(state);
initFeedDom();
initDragDom(state);
initInputV2(state);

// --- Game Loop (resilient) ---
let lastTime = performance.now();
function gameLoop(ts) {
  requestAnimationFrame(gameLoop);
  const dt = Math.min(ts - lastTime, 200);
  lastTime = ts;
  try {
    updateV2(state, dt);
    renderV2(state);
  } catch (err) {
    console.error('Frame error:', err);
  }
}
requestAnimationFrame(gameLoop);
