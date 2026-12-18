/**
 * DOM window & icon visibility sync.
 * Maps state.windows/icons/wallet to DOM hidden classes.
 */
import { logWindow } from '../data/run-log.js';

/** Map of window IDs → DOM element IDs. */
const WIN_MAP = {
  hackSession: 'hack-session',
  exploitRunner: 'exploit-runner',
  activityLog: 'activity-log',
  shop: 'shop-window',
  miner: 'miner-window',
  jobs: 'jobs-window',
  botnet: 'botnet-window',
  fleet: 'fleet-window',
  detail: 'detail-window',
  feed: 'feed-window',
};

/** Previous state for diff-based updates. */
const prev = {};

/** Reset diff cache (call on game reset). */
export function resetWindowSync() {
  for (const key of Object.keys(prev)) delete prev[key];
}

/**
 * Bring a window element to the top of the z-stack.
 * @param {object} state
 * @param {HTMLElement} el
 */
export function bringToFront(state, el) {
  state.topZ += 1;
  el.style.zIndex = state.topZ;
}

/**
 * Sync window/icon/widget visibility from state to DOM.
 * Called every frame — uses diffing to avoid DOM thrashing.
 * @param {object} state
 */
export function syncWindows(state) {
  // Windows
  for (const [key, elId] of Object.entries(WIN_MAP)) {
    const winState = state.windows[key];
    if (prev[key] !== winState) {
      const el = document.getElementById(elId);
      if (el) {
        el.classList.toggle('hidden', winState !== 'open');
        if (winState === 'open') bringToFront(state, el);
      }
      logWindow(key, winState === 'open' ? 'open' : 'close');
      prev[key] = winState;
    }
  }

  // Explicit focus request (e.g. hack session must be on top even if other windows open same frame)
  if (state.focusHackSession) {
    const el = document.getElementById('hack-session');
    if (el) bringToFront(state, el);
    state.focusHackSession = false;
  }

  // Phase3: wallet tracks live money each frame
  if (state.phase === 'phase3') state.walletDisplay = Math.floor(state.money);

  // Wallet widget
  if (prev.walletVisible !== state.walletVisible) {
    const el = document.getElementById('wallet-window');
    if (el) el.classList.toggle('hidden', !state.walletVisible);
    prev.walletVisible = state.walletVisible;
  }

  // Wallet amount — update text, flash only on day end
  if (prev.walletMoney !== state.walletDisplay) {
    const el = document.getElementById('wallet-amount');
    if (el) {
      el.textContent = `$${state.walletDisplay}`;
      // Flash only when explicitly flagged (day end)
      if (state.walletFlash) {
        el.classList.remove('updating');
        void el.offsetWidth;
        el.classList.add('updating');
        state.walletFlash = false;
      }
    }
    prev.walletMoney = state.walletDisplay;
  }

  // Calendar
  if (prev.day !== state.day) {
    const el = document.getElementById('cal-day');
    if (el) el.textContent = `DAY ${state.day}`;
    prev.day = state.day;
  }

  // Timer lives inside hack_session — no separate visibility sync needed

  // Hide calendar in phase3 (day counter not relevant)
  const isPhase3 = state.phase === 'phase3';
  syncIcon('taskbar-cal', !isPhase3);

  // Phase-2 icons hidden in phase3
  syncIcon('icon-hack',     !isPhase3);
  syncIcon('icon-activity', !isPhase3 && state.icons.activityLog);
  syncIcon('icon-shop',     !isPhase3 && state.icons.shop);
  syncIcon('icon-jobs',     !isPhase3 && state.icons.jobs);
  syncIcon('icon-miner',    !isPhase3 && state.icons.miner);
  syncIcon('icon-botnet',   !isPhase3 && state.icons.botnet);
  if (!isPhase3) {
    syncIconAlert('icon-miner', state.alertMiner);
    syncIconAlert('icon-botnet', state.alertBotnet);
  }

  // PC upgrade: laptop → desktop monitor
  const isPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
  if (prev.isPc !== isPc) {
    const frame = document.getElementById('laptop-frame');
    const kb = document.getElementById('keyboard-base');
    if (frame) frame.classList.toggle('pc-frame', isPc);
    if (kb) kb.classList.toggle('hidden', isPc);
    prev.isPc = isPc;
  }
}

/** Toggle a desktop icon's visibility. */
function syncIcon(elId, visible) {
  if (prev[elId] !== visible) {
    const el = document.getElementById(elId);
    if (el) el.classList.toggle('hidden', !visible);
    prev[elId] = visible;
  }
}

/** Pulse a desktop icon to alert the player; clears after animation. */
function syncIconAlert(elId, alert) {
  const key = `${elId}_alert`;
  if (prev[key] === alert) return;
  prev[key] = alert;
  const el = document.getElementById(elId);
  if (!el) return;
  if (alert) {
    el.classList.add('icon-pulse');
    setTimeout(() => {
      el.classList.remove('icon-pulse');
      prev[key] = false;
    }, 2400); // 3 pulses × 800ms
  }
}
