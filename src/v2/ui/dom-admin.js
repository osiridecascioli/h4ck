/**
 * DOM-based admin panel for v2.
 * Localhost-only, Pause + Hint + Report buttons.
 */
import { getReport } from '../data/run-log.js';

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
    report: document.getElementById('admin-report'),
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

  el.report.addEventListener('click', (e) => {
    e.stopPropagation();
    copyReport(state);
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
