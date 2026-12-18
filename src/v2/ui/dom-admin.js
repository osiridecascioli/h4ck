/**
 * DOM-based admin panel for v2.
 * Localhost-only, Pause + Hint + Report buttons.
 */
import { getReport } from '../data/run-log-report.js';
import { startHack, endHack } from '../day.js';
import { createStateV2 } from '../state.js';
import { showSplash } from './dom-splash.js';
import { resetWindowSync } from './dom-windows.js';
import { enterPhase3, enterPhase3Dom } from '../phase3-setup.js';

/** Admin enabled only on localhost. */
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', ''];
const isLocal = typeof location !== 'undefined'
  && LOCAL_HOSTS.includes(location.hostname);

let el = null;
let open = isLocal;

/** Init admin DOM refs and wire click handlers. */
export function initAdminDom(state) {
  if (!isLocal) return;

  el = {
    bar: document.getElementById('admin-bar'),
    pause: document.getElementById('admin-pause'),
    hint: document.getElementById('admin-hint'),
    money: document.getElementById('admin-money'),
    money5k: document.getElementById('admin-money5k'),
    money1m: document.getElementById('admin-money1m'),
    day: document.getElementById('admin-day'),
    reset: document.getElementById('admin-reset'),
    report: document.getElementById('admin-report'),
    phase3: document.getElementById('admin-phase3'),
  };

  el.pause.addEventListener('click', (e) => {
    e.stopPropagation();
    state.paused = !state.paused;
    syncAdminButtons(state);
  });

  el.hint.addEventListener('click', (e) => {
    e.stopPropagation();
    state.hintActive = !state.hintActive;
    syncAdminButtons(state);
  });

  el.money.addEventListener('click', (e) => {
    e.stopPropagation();
    addMoney(state, 500);
  });

  el.money5k.addEventListener('click', (e) => {
    e.stopPropagation();
    addMoney(state, 5000);
  });

  el.money1m.addEventListener('click', (e) => {
    e.stopPropagation();
    addMoney(state, 1_000_000);
  });

  el.day.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.phase !== 'desktop') return;
    // Simulate a full day: startHack increments day + sets up,
    // endHack does all transitions (icons, wallet, summary).
    startHack(state);
    endHack(state);
  });

  el.reset.addEventListener('click', (e) => {
    e.stopPropagation();
    resetGame(state);
  });

  el.report.addEventListener('click', (e) => {
    e.stopPropagation();
    copyReport(state);
  });

  el.phase3.addEventListener('click', (e) => {
    e.stopPropagation();
    enterPhase3(state);
    enterPhase3Dom();
  });

  syncAdminVisibility();
  syncAdminButtons(state);
}

/** Toggle admin panel visibility (F2). */
export function toggleAdminDom() {
  if (!isLocal) return;
  open = !open;
  syncAdminVisibility();
}

/** Sync admin bar display. */
function syncAdminVisibility() {
  if (!el) return;
  el.bar.classList.toggle('visible', open);
}

/** Sync button labels and active state. */
export function syncAdminButtons(state) {
  if (!el) return;
  el.pause.textContent = state.paused ? 'PLAY' : 'PAUSE';
  el.pause.classList.toggle('active', state.paused);
  el.hint.textContent = state.hintActive ? 'HINT:ON' : 'HINT';
  el.hint.classList.toggle('active', state.hintActive);
}

/** Reset game to splash — overwrites state in-place. */
export function resetGame(state) {
  const fresh = createStateV2();
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
  resetWindowSync();
  showSplash();
}

/** Add money and update wallet display. */
function addMoney(state, amount) {
  state.money += amount;
  state.walletDisplay = state.money;
  state.walletVisible = true;
}

/** Copy run report to clipboard with visual feedback. */
function copyReport(state) {
  const text = getReport(state);
  navigator.clipboard.writeText(text).then(() => {
    el.report.textContent = '✓ COPIED';
    el.report.classList.add('active');
    setTimeout(() => {
      el.report.textContent = '📋 REPORT';
      el.report.classList.remove('active');
    }, 2000);
  });
}
