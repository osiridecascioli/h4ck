/**
 * DOM-based splash screen for v2.
 * Reuses the same state shape as the canvas splash (createSplashState),
 * but renders to HTML instead of canvas.
 */
import { VERSION } from '../../version.js';

const LINES = [
  { text: '> BIOS CHECK.......... ', tag: 'OK' },
  { text: '> LOADING MODULES..... ', tag: 'OK' },
  { text: '> DARKNET LINK........ ', tag: 'OK' },
  { text: '> PROXY CHAIN......... ', tag: 'OK' },
  { text: `> HACK_RIG ${VERSION} `,  tag: 'READY' },
];

const STEP_MS = 350;
const TOTAL_MS = LINES.length * STEP_MS;
const DONE_PAUSE = 350;
const BAR_CHARS = 30;

/** Cache DOM refs. */
let el = null;
let prevVisible = -1;

/** Init splash DOM refs. */
export function initSplashDom() {
  el = {
    overlay: document.getElementById('splash-overlay'),
    lines: document.getElementById('splash-lines'),
    bar: document.getElementById('splash-bar'),
    prompt: document.getElementById('splash-prompt'),
  };
}

/**
 * Update splash state (pure logic, same as canvas version).
 * @param {object} splash
 * @param {number} dt
 */
export function updateSplashDom(splash, dt) {
  splash.elapsed += dt;
  splash.progress = Math.min(1, splash.elapsed / TOTAL_MS);
  splash.visibleLines = Math.min(
    LINES.length,
    Math.floor(splash.elapsed / STEP_MS) + 1,
  );
  splash.ready = splash.elapsed >= TOTAL_MS + DONE_PAUSE;
}

/**
 * Render splash to DOM.
 * @param {object} splash
 */
export function renderSplashDom(splash) {
  if (!el) return;

  // Update visible lines (only when count changes)
  if (splash.visibleLines !== prevVisible) {
    let html = '';
    for (let i = 0; i < splash.visibleLines && i < LINES.length; i++) {
      const line = LINES[i];
      const stepDone = splash.elapsed >= (i + 1) * STEP_MS;
      const tagHtml = stepDone
        ? `<span class="tag">${line.tag}</span>`
        : '';
      html += `${line.text}${tagHtml}<br>`;
    }
    el.lines.innerHTML = html;
    prevVisible = splash.visibleLines;
  }

  // Progress bar
  const pct = splash.progress;
  const filled = Math.floor(pct * BAR_CHARS);
  const bar = '█'.repeat(filled) + '░'.repeat(BAR_CHARS - filled);
  const percent = `${Math.floor(pct * 100)}%`;
  const pctClass = pct >= 1 ? ' pct-done' : '';
  el.bar.innerHTML = `[${bar}] <span class="${pctClass}">${percent}</span>`;

  // Show "PRESS ENTER" prompt when ready
  if (splash.ready && el.prompt) {
    el.prompt.classList.remove('hidden');
  }
}

/** Hide the splash overlay. */
export function hideSplash() {
  if (el) el.overlay.classList.add('hidden');
  prevVisible = -1;
}

/** Show the splash overlay (for reset). */
export function showSplash() {
  if (el) el.overlay.classList.remove('hidden');
  prevVisible = -1;
}
