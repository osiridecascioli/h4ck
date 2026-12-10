/**
 * DOM-based rendering for v2.
 * Replaces all canvas UI drawing. Called each frame from game loop.
 */
import { DAY_DURATION_MS } from '../state.js';

/** Cache of DOM elements (populated once on init). */
let el = null;

/** Grab all DOM refs once. */
export function initDomRefs() {
  el = {
    root: document.getElementById('v2-root'),
    // Timer
    timerFill: document.getElementById('timer-fill'),
    timerText: document.getElementById('timer-text'),
    // Calendar
    calDay: document.getElementById('cal-day'),
    // Hack session
    hackTitle: document.getElementById('hack-title'),
    hackOp: document.getElementById('hack-op'),
    currentSymbol: document.getElementById('current-symbol'),
    flashReward: document.getElementById('flash-reward'),
    buttons: [...document.querySelectorAll('.sym-btn')],
    // Logs
    exploitLog: document.getElementById('exploit-log'),
    earningsLog: document.getElementById('earnings-log'),
    // Wallet
    walletAmount: document.getElementById('wallet-amount'),
    // Overlays
    pauseOverlay: document.getElementById('pause-overlay'),
    dayEnd: document.getElementById('day-end-overlay'),
    deTitle: document.getElementById('de-title'),
    deEarnings: document.getElementById('de-earnings'),
    deHacks: document.getElementById('de-hacks'),
    deTotal: document.getElementById('de-total'),
    // Admin
    adminBar: document.getElementById('admin-bar'),
    adminPause: document.getElementById('admin-pause'),
    adminHint: document.getElementById('admin-hint'),
  };
}

/** @returns {object} Cached DOM refs */
export function getDomRefs() { return el; }

/** Previous render values to avoid unnecessary DOM writes. */
const prev = {};

/**
 * Render the gameplay phase to DOM.
 * @param {object} state
 */
export function renderGameplay(state) {
  if (!el) return;

  // Timer bar
  const pct = Math.max(0, state.dayTimer / DAY_DURATION_MS);
  const pctStr = `${(pct * 100).toFixed(1)}%`;
  if (prev.pct !== pctStr) {
    el.timerFill.style.width = pctStr;
    const color = pct > 0.5 ? '#00ff41' : pct > 0.2 ? '#ffdd00' : '#ff0040';
    if (prev.timerColor !== color) {
      el.timerFill.style.background = color;
      el.timerText.style.color = color;
      prev.timerColor = color;
    }
    prev.pct = pctStr;
  }

  // ceil during gameplay: shows 10s→1s, never 0s (day ends at 0)
  const secs = Math.ceil(state.dayTimer / 1000);
  if (prev.secs !== secs) {
    el.timerText.textContent = `${secs}s`;
    prev.secs = secs;
  }

  // Calendar
  if (prev.day !== state.day) {
    el.calDay.textContent = `DAY ${state.day}`;
    prev.day = state.day;
  }

  // Job title
  const title = `hack_session — ${state.job.name}`;
  if (prev.title !== title) {
    el.hackTitle.textContent = title;
    prev.title = title;
  }

  // Hack operation text
  if (prev.hackOp !== state.hackOp) {
    el.hackOp.textContent = state.hackOp || '';
    prev.hackOp = state.hackOp;
  }

  // Current symbol
  renderSymbol(state);

  // Flash effect
  renderFlash(state);

  // Wallet
  if (prev.money !== state.money) {
    el.walletAmount.textContent = `$${state.money}`;
    prev.money = state.money;
  }

  // Pause overlay
  const paused = state.paused;
  if (prev.paused !== paused) {
    el.pauseOverlay.classList.toggle('visible', paused);
    prev.paused = paused;
  }

  // Hint buttons
  renderHint(state);
}

/** Update the current symbol display. */
function renderSymbol(state) {
  if (prev.symbol !== state.currentSymbol) {
    el.currentSymbol.textContent = state.currentSymbol || '';
    prev.symbol = state.currentSymbol;
  }
}

/** Manage flash class and reward text. */
function renderFlash(state) {
  const hasFlash = state.flash && state.flash.timer > 0;
  if (prev.hasFlash !== hasFlash) {
    el.currentSymbol.classList.toggle('flash', hasFlash);
    prev.hasFlash = hasFlash;
  }
  if (hasFlash && state.flash.type === 'correct' && state.flash.reward) {
    const txt = `+$${state.flash.reward}`;
    if (prev.rewardTxt !== txt) {
      el.flashReward.textContent = txt;
      el.flashReward.classList.add('visible');
      prev.rewardTxt = txt;
    }
  } else if (!hasFlash && prev.rewardTxt) {
    el.flashReward.classList.remove('visible');
    prev.rewardTxt = null;
  }
}

/** Highlight the correct button in hint mode. */
function renderHint(state) {
  const hintKey = state.hintActive ? state.currentSymbol : null;
  if (prev.hintKey !== hintKey) {
    el.buttons.forEach((btn, i) => {
      const isHint = hintKey && i === symbolToIndex(hintKey);
      btn.classList.toggle('hint', isHint);
    });
    prev.hintKey = hintKey;
  }
}

const SYM_ORDER = ['#', '@', '$', '%'];
function symbolToIndex(sym) { return SYM_ORDER.indexOf(sym); }
