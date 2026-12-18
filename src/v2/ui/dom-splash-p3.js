/**
 * Phase 3 unified transition: boot + mission briefing.
 * Replaces separate reboot + splash with one fluid sequence.
 * Typewriter-style text, Enter to skip/proceed.
 */

/** Boot lines (rack server POST), then briefing. */
const BOOT_LINES = [
  { text: '> RACK SERVER v3.1 — POST OK', delay: 500, cls: 'sp3-boot' },
  { text: '> FLEET CONTROLLER ... ONLINE', delay: 900, cls: 'sp3-boot' },
  { text: '> NETWORK BRIDGE ... ONLINE',   delay: 1200, cls: 'sp3-boot' },
];
const BRIEF_LINES = [
  { text: '', delay: 1600 },
  { text: '> TARGET ACQUIRED', delay: 1800 },
  { text: '', delay: 2000 },
  { text: '  MEGACORP — Global defense network detected.', delay: 2200 },
  { text: '  Breach their defenses. Build your fleet.', delay: 2600 },
];
const PROMPT_DELAY = 3000;

let overlayEl = null;
let onDone = null;
let ready = false;
let keyHandler = null;
let timers = [];

/** Create the overlay element (once, hidden). */
export function initSplashP3Dom() {
  overlayEl = document.createElement('div');
  overlayEl.id = 'splash-p3-overlay';
  overlayEl.className = 'hidden';
  document.getElementById('v2-root').appendChild(overlayEl);
}

/**
 * Show the unified phase 3 transition (boot + briefing).
 * @param {function} cb - Called once on dismiss (Enter)
 */
export function showSplashP3(cb) {
  if (!overlayEl) { cb(); return; }
  onDone = cb;
  ready = false;
  timers = [];
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = `
    <div id="sp3-lines"></div>
    <div id="sp3-prompt" class="hidden">> PRESS ENTER TO BEGIN_</div>
  `;

  const linesEl = document.getElementById('sp3-lines');
  const promptEl = document.getElementById('sp3-prompt');
  const allLines = [...BOOT_LINES, ...BRIEF_LINES];

  for (const line of allLines) {
    const t = setTimeout(() => {
      const div = document.createElement('div');
      div.className = line.cls || 'sp3-line';
      div.textContent = line.text || ' ';
      linesEl.appendChild(div);
    }, line.delay);
    timers.push(t);
  }

  // Show prompt after all lines
  const pt = setTimeout(() => {
    promptEl.classList.remove('hidden');
    ready = true;
  }, PROMPT_DELAY);
  timers.push(pt);

  keyHandler = (e) => {
    if (e.key === 'Enter') {
      if (ready) { dismiss(); return; }
      // Skip: show everything instantly
      timers.forEach(clearTimeout);
      timers = [];
      linesEl.innerHTML = '';
      for (const line of allLines) {
        const div = document.createElement('div');
        div.className = line.cls || 'sp3-line';
        div.textContent = line.text || ' ';
        linesEl.appendChild(div);
      }
      promptEl.classList.remove('hidden');
      ready = true;
    }
  };
  document.addEventListener('keydown', keyHandler, true);
}

/** Hide splash, clean up, fire callback. */
function dismiss() {
  timers.forEach(clearTimeout);
  timers = [];
  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler, true);
    keyHandler = null;
  }
  if (overlayEl) overlayEl.classList.add('hidden');
  ready = false;
  if (onDone) { const cb = onDone; onDone = null; cb(); }
}
