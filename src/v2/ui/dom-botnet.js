/**
 * Botnet window: activation splash + passive hack status log.
 * Also updates the exploit_runner title bar when botnet is active.
 */

let statusEl = null;
let logEl = null;
let exploitTitleEl = null;
let hackSessionEl = null;
let overlayEl = null;
let prevJobCount = -1;
let prevBotnetActive = null;

/** True while the activation splash is playing. */
let splashActive = false;
/** Prevents the splash from replaying across opens. */
let splashPlayed = false;

const SPLASH_LINES = [
  '> BOTNET v1.0 INITIALIZING...',
  '> CONNECTING TO C2 SERVER... OK',
  '> LOADING EXPLOIT MODULES... OK',
  '> DEPLOYING BOTS: 3 NODES ONLINE',
  '> STATUS: ACTIVE — AUTO-HACK ENABLED',
];
const SPLASH_STEP_MS = 350;
const SPLASH_END_MS  = 600;

/** Init DOM refs for botnet window. */
export function initBotnetDom() {
  statusEl = document.getElementById('botnet-status');
  logEl = document.getElementById('botnet-log');
  exploitTitleEl = document.querySelector('#exploit-runner .title-text');
  hackSessionEl = document.getElementById('hack-session');

  // Inject overlay once into hack-session; shown/hidden via class toggle
  overlayEl = document.createElement('div');
  overlayEl.className = 'exploit-botnet-overlay';
  overlayEl.innerHTML = '<span class="ebot-icon">🤖</span>'
    + '<span class="ebot-text">BOTNET ACTIVE</span>'
    + '<span class="ebot-sub">AUTO-HACK RUNNING</span>';
  if (hackSessionEl) hackSessionEl.appendChild(overlayEl);
}

/**
 * Trigger the one-time activation splash.
 * Called by input.js when the botnet window is first opened.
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
      div.style.color = '#ff41a0'; // last line in pink
    }
    div.textContent = SPLASH_LINES[index];
    logEl.appendChild(div);
    setTimeout(() => runSplashLine(index + 1), SPLASH_STEP_MS);
  } else {
    setTimeout(() => {
      splashActive = false;
      prevJobCount = -1; // force immediate re-render
    }, SPLASH_END_MS);
  }
}

/**
 * Render botnet window contents (skipped while splash is playing).
 * Also syncs exploit_runner title bar to show botnet activity.
 * @param {object} state
 */
export function renderBotnet(state) {
  if (!statusEl || !logEl) return;

  // Sync hack-session: shrink + overlay + title when botnet is active
  const botActive = state.windows && state.windows.botnet !== 'closed';
  if (prevBotnetActive !== botActive) {
    prevBotnetActive = botActive;
    if (hackSessionEl) hackSessionEl.classList.toggle('botnet-shrink', botActive);
    if (overlayEl) overlayEl.classList.toggle('visible', botActive);
    if (exploitTitleEl) {
      exploitTitleEl.textContent = botActive
        ? 'exploit_runner — 🤖'
        : 'exploit_runner';
    }
  }

  if (splashActive) return;

  const jobs = state.botnetJobCount || 0;
  const income = state.botnetIncome || 0;
  const cacheKey = `${jobs}:${income}`;
  if (prevJobCount === cacheKey) return;
  prevJobCount = cacheKey;

  logEl.innerHTML = '';
  const addLine = (txt, color) => {
    const div = document.createElement('div');
    div.className = 'log-line';
    if (color) div.style.color = color;
    div.textContent = txt;
    logEl.appendChild(div);
  };

  if (jobs === 0) {
    addLine('No jobs yet — waiting for hack session...', 'rgba(255,65,160,0.5)');
  } else {
    addLine(`Jobs completed: ${jobs}`, '#ff41a0');
    addLine(`Income: $${income.toLocaleString()}`, '#00ff41');
    if (state.job) addLine(`Last job: ${state.job.name}`, '#aaa');
    addLine('─────────────────────', 'rgba(255,255,255,0.15)');
    const max = Math.min(jobs, 6);
    for (let i = max; i >= 1; i--) {
      addLine(`  #${jobs - i + 1} ✓ auto-hack`);
    }
  }
  statusEl.textContent = jobs === 0
    ? '🤖 BOTNET ACTIVE — READY'
    : `🤖 ${jobs} JOBS | $${income.toLocaleString()}`;
}
