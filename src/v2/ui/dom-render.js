/**
 * DOM-based rendering for v2.
 * Replaces all canvas UI drawing. Called each frame from game loop.
 */
import { getDayDuration } from '../state.js';

/** Cache of DOM elements (populated once on init). */
let el = null;

/** Container for floating reward numbers. */
let floatContainer = null;

/**
 * Spawn a floating +$X reward number near the symbol display.
 * @param {string} text - e.g. "+$450"
 * @param {boolean} [bot=false] - bot color variant
 */
export function spawnFloat(text, bot = false) {
  if (!floatContainer) return;
  const div = document.createElement('div');
  div.className = 'float-reward';
  if (bot) div.style.color = '#ff41a0';
  // Position near center of hack area
  div.style.left = `${380 + Math.random() * 100}px`;
  div.style.top = `${200 + Math.random() * 60}px`;
  div.textContent = text;
  floatContainer.appendChild(div);
  setTimeout(() => div.remove(), 850);
}

/** Grab all DOM refs once. */
export function initDomRefs() {
  floatContainer = document.getElementById('float-container');
  el = {
    root: document.getElementById('v2-root'),
    timerFill: document.getElementById('timer-fill'),
    timerText: document.getElementById('timer-text'),
    hackTitle: document.getElementById('hack-title'),
    jobName: document.getElementById('job-name'),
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
  renderDecoder(state);
}

/** Timer bar + seconds text. Cyan→yellow→red. */
function renderTimer(state) {
  const duration = getDayDuration(state.upgrades ? state.upgrades.cpu : 0);
  const pct = Math.max(0, state.dayTimer / duration);
  const pctStr = `${(pct * 100).toFixed(1)}%`;
  if (prev.pct !== pctStr) {
    el.timerFill.style.width = pctStr;
    const color = pct > 0.5 ? '#00e5ff' : pct > 0.2 ? '#ffdd00' : '#ff0040';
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
  const name = state.job ? state.job.name : '';
  if (prev.jobName !== name) {
    el.jobName.textContent = name;
    prev.jobName = name;
  }
}

function renderHackOp(state) {
  if (prev.hackOp !== state.hackOp) {
    el.hackOp.textContent = state.hackOp || '';
    prev.hackOp = state.hackOp;
  }
}

/** Sequence progress dots: done ✓, remaining ○ */
function renderSeqDots(state) {
  const total = state.sequence ? state.sequence.length : 0;
  const idx = state.seqIndex || 0;
  const autoStep = state.autoComplete ? (state.autoCompleteStep || 0) : idx;
  const key = `${total}:${idx}:${autoStep}`;
  if (prev.seqKey === key) return;
  prev.seqKey = key;

  if (total <= 1) {
    el.seqDots.innerHTML = '';
    return;
  }
  let html = '';
  for (let i = 0; i < total; i++) {
    if (i < autoStep) {
      html += '<span class="dot decoded">✓</span>';
    } else {
      const done = i < idx ? ' done' : '';
      html += `<span class="dot${done}"></span>`;
    }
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
    const combo = state.flash.combo;
    const comboStr = combo && combo > 1.0 ? ` x${combo}` : '';
    const txt = `+$${state.flash.reward}${comboStr}`;
    if (prev.rewardTxt !== txt) {
      const isBot = state.upgrades && state.upgrades.botnet > 0;
      spawnFloat(txt, isBot);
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

/** Render decoder disabled buttons + v3 glow (also covers admin hint). */
function renderDecoder(state) {
  const disabled = state.decoderDimmed || [];
  const decoder = state.upgrades ? state.upgrades.decoder : 0;
  const showGlow = decoder >= 3 || state.hintActive;
  const correctIdx = state.currentSymbol ? symbolToIndex(state.currentSymbol) : -1;
  const key = `${disabled.join(',')}:${showGlow ? correctIdx : -1}`;
  if (prev.decoderKey === key) return;
  prev.decoderKey = key;

  el.buttons.forEach((btn, i) => {
    const isDisabled = disabled.includes(i);
    const isGlow = showGlow && i === correctIdx && !isDisabled;
    btn.classList.toggle('sym-disabled', isDisabled);
    btn.classList.toggle('sym-hint', isGlow);
    btn.disabled = isDisabled;
  });
}

const SYM_ORDER = ['#', '@', '$', '%'];
function symbolToIndex(sym) { return SYM_ORDER.indexOf(sym); }
