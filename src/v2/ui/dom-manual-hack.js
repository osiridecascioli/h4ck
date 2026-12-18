/**
 * Phase 3 manual hack terminal — Zero-Day exploit runner.
 * Renders rhythm-hack UI in a window on the right monitor.
 */
import { startManualHack, stopManualHack } from '../phase3-manual.js';
import { spawnSequence, checkKey, checkButton } from '../rhythm.js';
import { RHYTHM_SYMBOLS, KEY_MAP } from '../state.js';

let winEl = null;
let symbolEl = null;
let dotsEl = null;
let flashEl = null;
let hackBtnEl = null;
let prevKey = null;

/** Create the manual-hack window and wire events. */
export function initManualHackDom(state) {
  // ⚡ button in megacorp bar
  hackBtnEl = document.getElementById('mc-manual-hack');
  if (hackBtnEl) {
    hackBtnEl.addEventListener('click', () => toggleManualHack(state));
  }

  // Build the terminal window (injected into right monitor)
  winEl = document.createElement('div');
  winEl.id = 'zerohack-window';
  winEl.className = 'terminal-window hidden';
  winEl.innerHTML = `
    <div class="title-bar">
      <span class="title-text">zero_day_exploit</span>
      <div class="win-actions">
        <span class="zh-close">×</span>
      </div>
    </div>
    <div class="win-body">
      <div class="zh-label">⚡ DIRECT ATTACK — input sequence</div>
      <div id="zh-dots" class="zh-dots"></div>
      <div id="zh-symbol" class="zh-symbol"></div>
      <div id="zh-flash" class="zh-flash"></div>
      <div class="zh-buttons">${buttonHtml()}</div>
    </div>`;

  const rightMon = document.getElementById('desktop-right');
  if (rightMon) rightMon.appendChild(winEl);

  // Close button
  winEl.querySelector('.zh-close').addEventListener('click', () => closeManualHack(state));

  // Symbol buttons
  winEl.querySelectorAll('.zh-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!state.phase3.manualHacking) return;
      checkButton(state, parseInt(btn.dataset.idx, 10));
    });
  });

  symbolEl = document.getElementById('zh-symbol');
  dotsEl = document.getElementById('zh-dots');
  flashEl = document.getElementById('zh-flash');
}

/** Handle keyboard input for manual hack. */
export function handleManualHackKey(state, e) {
  if (!state.phase3.manualHacking) return false;
  const arrows = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'];
  if (!arrows.includes(e.key)) return false;
  e.preventDefault();
  checkKey(state, e.key);
  return true;
}

/** Toggle manual hack on/off. */
function toggleManualHack(state) {
  if (state.phase3.manualHacking) {
    closeManualHack(state);
  } else {
    openManualHack(state);
  }
}

/** Open the manual hack terminal. */
function openManualHack(state) {
  if (state.phase3.megacorp.breached) return;
  startManualHack(state);
  spawnSequence(state);
  if (winEl) winEl.classList.remove('hidden');
  if (hackBtnEl) hackBtnEl.classList.add('zh-active');
  prevKey = null;
}

/** Close the manual hack terminal. */
function closeManualHack(state) {
  stopManualHack(state);
  if (winEl) winEl.classList.add('hidden');
  if (hackBtnEl) hackBtnEl.classList.remove('zh-active');
  prevKey = null;
}

/** Auto-close on breach. */
export function checkBreachClose(state) {
  if (state.phase3.megacorp.breached && state.phase3.manualHacking) {
    closeManualHack(state);
  }
}

/** Render the manual hack UI. */
export function renderManualHack(state) {
  if (!symbolEl || !state.phase3.manualHacking) return;
  const key = `${state.currentSymbol}:${state.seqIndex}:${state.sequence?.length}:${state.flash?.timer}`;
  if (key === prevKey) return;
  prevKey = key;

  symbolEl.textContent = state.currentSymbol || '';
  symbolEl.classList.toggle('flash', !!(state.flash && state.flash.timer > 0));

  renderDots(state);
  renderFlash(state);
}

/** Render sequence progress dots. */
function renderDots(state) {
  const total = state.sequence ? state.sequence.length : 0;
  if (total <= 1) { dotsEl.innerHTML = ''; return; }
  let html = '';
  for (let i = 0; i < total; i++) {
    html += `<span class="dot${i < state.seqIndex ? ' done' : ''}"></span>`;
  }
  dotsEl.innerHTML = html;
}

/** Show damage flash on hit. */
function renderFlash(state) {
  if (state.flash && state.flash.dmg && state.flash.timer > 0) {
    flashEl.textContent = `⚡ -${state.flash.dmg} HP`;
    flashEl.classList.add('visible');
  } else {
    flashEl.classList.remove('visible');
  }
}

/** Build HTML for the 4 symbol buttons. */
function buttonHtml() {
  return KEY_MAP.map((k, i) =>
    `<button class="zh-btn" data-idx="${i}"><span class="sym">${RHYTHM_SYMBOLS[i]}</span><span class="key-label">${k.label || k.key}</span></button>`
  ).join('');
}
