/**
 * Hardware reboot sequence: shown when PC upgrade triggers.
 * Visual style matches the boot splash (>, UPPERCASE, bar, .tag).
 */
import { UPGRADES } from '../data/upgrades.js';
import { playBootSequence } from '../../audio.js';

const BAR_CHARS = 30;

let overlayEl = null;
let callback = null;
let stateRef = null;

/** Create overlay element (once). */
export function initRebootDom() {
  overlayEl = document.createElement('div');
  overlayEl.id = 'reboot-overlay';
  overlayEl.className = 'hidden';
  document.getElementById('v2-root').appendChild(overlayEl);
}

/**
 * Run the reboot sequence, then call onDone.
 * @param {object} upgrades - state.upgrades (for hardware names)
 * @param {function} onDone
 * @param {object} [state]
 */
export function runReboot(upgrades, onDone, state) {
  if (!overlayEl) return onDone();
  callback = onDone;
  stateRef = state || null;
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = '<div class="reboot-content"></div>';

  const cpuUpg = UPGRADES.find((u) => u.key === 'cpu' && u.level === upgrades.cpu);
  const ramUpg = UPGRADES.find((u) => u.key === 'ram' && u.level === upgrades.ram);
  const cpuName = (cpuUpg ? cpuUpg.name : 'UNKNOWN CPU').toUpperCase();
  const ramName = (ramUpg ? ramUpg.name : 'UNKNOWN RAM').toUpperCase();

  const lines = [
    { text: '> SHUTTING DOWN.......... ', tag: 'OK',  delay: 300 },
    { text: '> DETECTING HARDWARE..... ', tag: 'OK',  delay: 400 },
    { text: `> CPU: ${cpuName}... `,      tag: 'OK',  delay: 350 },
    { text: `> RAM: ${ramName}... `,      tag: 'OK',  delay: 350 },
    { text: '> REBOOTING...',             tag: null,  delay: 300 },
  ];

  let elapsed = 0;
  for (const line of lines) {
    elapsed += line.delay;
    setTimeout(() => addLine(line.text, line.tag), elapsed);
  }

  // Progress bar (text-based, animated over 1500ms)
  elapsed += 200;
  setTimeout(() => showProgress(1500), elapsed);

  // SYSTEM READY_
  elapsed += 1600;
  setTimeout(() => showReady(), elapsed);

  // Done
  elapsed += 600;
  setTimeout(() => finish(), elapsed);
}

function getContent() {
  return overlayEl ? overlayEl.querySelector('.reboot-content') : null;
}

function addLine(text, tag) {
  const content = getContent();
  if (!content) return;
  const div = document.createElement('div');
  div.className = 'reboot-line';
  if (tag) {
    div.innerHTML = `${text}<span class="tag">${tag}</span>`;
  } else {
    div.textContent = text;
  }
  content.appendChild(div);
}

/** Animate a text-based progress bar over durationMs. */
function showProgress(durationMs) {
  const content = getContent();
  if (!content) return;
  const div = document.createElement('div');
  div.className = 'reboot-line reboot-bar-text';
  content.appendChild(div);

  const startTime = Date.now();
  const tick = () => {
    const pct = Math.min(1, (Date.now() - startTime) / durationMs);
    const filled = Math.floor(pct * BAR_CHARS);
    const bar = '█'.repeat(filled) + '░'.repeat(BAR_CHARS - filled);
    const percent = `${Math.floor(pct * 100)}%`;
    const pctClass = pct >= 1 ? ' class="tag"' : '';
    div.innerHTML = `[${bar}] <span${pctClass}>${percent}</span>`;
    if (pct < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function showReady() {
  const content = getContent();
  if (!content) return;
  const div = document.createElement('div');
  div.className = 'reboot-line reboot-ready';
  div.textContent = '> SYSTEM READY_';
  content.appendChild(div);
}

function finish() {
  playBootSequence();
  if (overlayEl) overlayEl.classList.add('hidden');
  if (callback) callback();
  callback = null;
  stateRef = null;
}
