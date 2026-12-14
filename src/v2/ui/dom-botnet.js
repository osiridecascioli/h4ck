/**
 * Botnet window: activation splash + passive hack status log.
 */

let statusEl = null;
let logEl = null;
let prevJobCount = -1;

/** True while the activation splash is playing. */
let splashActive = false;
/** Prevents the splash from replaying if the window is closed/reopened. */
let splashPlayed = false;

const SPLASH_LINES = [
  'BOTNET INITIALIZED...',
  'CONNECTING TO TARGETS...',
  'ACTIVE',
];
const SPLASH_STEP_MS = 500;
const SPLASH_END_MS  = 800;

/** Init DOM refs for botnet window. */
export function initBotnetDom() {
  statusEl = document.getElementById('botnet-status');
  logEl = document.getElementById('botnet-log');
}

/**
 * Trigger the one-time activation splash.
 * Called by dom-rig.js on the first botnet purchase.
 */
export function triggerBotnetSplash() {
  if (splashPlayed) return;
  splashPlayed = true;
  splashActive = true;
  if (logEl) logEl.innerHTML = '';
  if (statusEl) statusEl.textContent = '🤖 INITIALIZING...';
  runSplashLine(0);
}

/** Append one splash line, schedule the next. */
function runSplashLine(index) {
  if (!logEl) return;
  if (index < SPLASH_LINES.length) {
    const div = document.createElement('div');
    div.className = 'log-line';
    if (index === SPLASH_LINES.length - 1) {
      div.style.color = '#ff41a0'; // "ACTIVE" in pink
    }
    div.textContent = SPLASH_LINES[index];
    logEl.appendChild(div);
    setTimeout(() => runSplashLine(index + 1), SPLASH_STEP_MS);
  } else {
    // All lines shown — brief pause then hand off to normal render
    setTimeout(() => {
      splashActive = false;
      prevJobCount = -1; // force immediate re-render
    }, SPLASH_END_MS);
  }
}

/**
 * Render botnet window contents (skipped while splash is playing).
 * @param {object} state
 */
export function renderBotnet(state) {
  if (!statusEl || !logEl) return;
  if (splashActive) return;

  const jobs = state.botnetJobCount || 0;
  if (jobs === prevJobCount) return;

  logEl.innerHTML = '';
  const max = Math.min(jobs, 10);
  for (let i = max; i >= 1; i--) {
    const div = document.createElement('div');
    div.className = 'log-line';
    div.textContent = `job #${jobs - i + 1} ✓ passive hack`;
    logEl.appendChild(div);
  }
  statusEl.textContent = jobs === 0
    ? '🤖 BOTNET ACTIVE — READY'
    : `🤖 ${jobs} JOBS COMPLETED`;
  prevJobCount = jobs;
}
