/**
 * DOM-based rendering for v2.
 * Replaces all canvas UI drawing. Called each frame from game loop.
 */
import { getDayDuration } from '../state.js';

/** Cache of DOM elements (populated once on init). */
let el = null;

/** Grab all DOM refs once. */
export function initDomRefs() {
  el = {
    root: document.getElementById('v2-root'),
    timerFill: document.getElementById('timer-fill'),
    timerText: document.getElementById('timer-text'),
    hackTitle: document.getElementById('hack-title'),
    hackOp: document.getElementById('hack-op'),
    currentSymbol: document.getElementById('current-symbol'),
    flashReward: document.getElementById('flash-reward'),
    seqDots: document.getElementById('seq-dots'),
    buttons: [...document.querySelectorAll('.sym-btn')],
    exploitLog: document.getElementById('exploit-log'),
    earningsLog: document.getElementById('earnings-log'),
    pauseOverlay: document.getElementById('pause-overlay'),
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
  renderTimer(state);
  renderJobTitle(state);
  renderHackOp(state);
  renderSeqDots(state);
  renderSymbol(state);
  renderFlash(state);
  renderPause(state);
  renderHint(state);
  renderMacroPress(state);
}

/** Timer bar + seconds text. White→yellow→red. */
function renderTimer(state) {
  const duration = getDayDuration(state.upgrades ? state.upgrades.cpu : 0);
  const pct = Math.max(0, state.dayTimer / duration);
  const pctStr = `${(pct * 100).toFixed(1)}%`;
  if (prev.pct !== pctStr) {
    el.timerFill.style.width = pctStr;
    const color = pct > 0.5 ? '#e0e0e0' : pct > 0.2 ? '#ffdd00' : '#ff0040';
    if (prev.timerColor !== color) {
      el.timerFill.style.background = color;
      el.timerText.style.color = color;
      prev.timerColor = color;
    }
    prev.pct = pctStr;
  }
  const secs = Math.ceil(state.dayTimer / 1000);
  if (prev.secs !== secs) {
    el.timerText.textContent = `${secs}s`;
    prev.secs = secs;
  }
}

function renderJobTitle(state) {
  const jobName = state.job ? state.job.name : 'hack_session';
  const title = `hack_session — ${jobName}`;
  if (prev.title !== title) {
    el.hackTitle.textContent = title;
    prev.title = title;
  }
}

function renderHackOp(state) {
  if (prev.hackOp !== state.hackOp) {
    el.hackOp.textContent = state.hackOp || '';
    prev.hackOp = state.hackOp;
  }
}

/** Sequence progress dots: ○ ○ → ● ○ → ● ● */
function renderSeqDots(state) {
  const len = state.sequence ? state.sequence.length : 0;
  const idx = state.seqIndex;
  const key = `${len}:${idx}`;
  if (prev.seqKey === key) return;
  prev.seqKey = key;

  if (len <= 1) {
    el.seqDots.innerHTML = '';
    return;
  }
  let html = '';
  for (let i = 0; i < len; i++) {
    const done = i < idx ? ' done' : '';
    html += `<span class="dot${done}"></span>`;
  }
  el.seqDots.innerHTML = html;
}

function renderSymbol(state) {
  if (prev.symbol !== state.currentSymbol) {
    el.currentSymbol.textContent = state.currentSymbol || '';
    prev.symbol = state.currentSymbol;
  }
}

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

function renderPause(state) {
  if (prev.paused !== state.paused) {
    el.pauseOverlay.classList.toggle('visible', state.paused);
    prev.paused = state.paused;
  }
}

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

/** Visual flash when macro auto-presses a button. */
function renderMacroPress(state) {
  const idx = state.macroPressIdx;
  if (idx >= 0 && idx !== prev.macroIdx) {
    el.buttons.forEach((btn) => btn.classList.remove('macro-flash'));
    if (el.buttons[idx]) {
      el.buttons[idx].classList.add('macro-flash');
      // Remove after animation
      setTimeout(() => el.buttons[idx]?.classList.remove('macro-flash'), 200);
    }
    prev.macroIdx = idx;
  } else if (idx === -1 && prev.macroIdx !== -1) {
    prev.macroIdx = -1;
  }
}

const SYM_ORDER = ['#', '@', '$', '%'];
function symbolToIndex(sym) { return SYM_ORDER.indexOf(sym); }
