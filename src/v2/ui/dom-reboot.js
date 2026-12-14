/**
 * Hardware reboot sequence: shown when PC upgrade triggers.
 * Fade to black → hardware detection → progress bar → SYSTEM READY.
 */
import { UPGRADES } from '../data/upgrades.js';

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
 */
export function runReboot(upgrades, onDone, state) {
  if (!overlayEl) return onDone();
  callback = onDone;
  stateRef = state || null;
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = '<div class="reboot-content"></div>';

  const cpuUpg = UPGRADES.find((u) => u.key === 'cpu' && u.level === upgrades.cpu);
  const ramUpg = UPGRADES.find((u) => u.key === 'ram' && u.level === upgrades.ram);
  const cpuName = cpuUpg ? cpuUpg.name : 'Unknown CPU';
  const ramName = ramUpg ? ramUpg.name : 'Unknown RAM';

  const lines = [
    { text: 'Shutting down...', delay: 300 },
    { text: '', delay: 200 },
    { text: 'Detecting new hardware...', delay: 400 },
    { text: `  CPU: ${cpuName} .... OK`, delay: 250 },
    { text: `  RAM: ${ramName} ..... OK`, delay: 250 },
    { text: '', delay: 200 },
    { text: 'Rebooting...', delay: 300 },
  ];

  let elapsed = 0;
  for (const line of lines) {
    elapsed += line.delay;
    setTimeout(() => addLine(line.text), elapsed);
  }
  // Progress bar
  elapsed += 200;
  setTimeout(() => showProgress(), elapsed);
  // SYSTEM READY
  elapsed += 1500;
  setTimeout(() => showReady(), elapsed);
  // Done
  elapsed += 500;
  setTimeout(() => finish(), elapsed);
}

function getContent() {
  return overlayEl ? overlayEl.querySelector('.reboot-content') : null;
}

function addLine(text) {
  const content = getContent();
  if (!content) return;
  const div = document.createElement('div');
  div.className = 'reboot-line';
  div.textContent = text;
  content.appendChild(div);
}

function showProgress() {
  const content = getContent();
  if (!content) return;
  const bar = document.createElement('div');
  bar.className = 'reboot-bar';
  bar.innerHTML = '<div class="reboot-fill"></div>';
  content.appendChild(bar);
}

function showReady() {
  const content = getContent();
  if (!content) return;
  const div = document.createElement('div');
  div.className = 'reboot-line reboot-ready';
  div.textContent = 'SYSTEM READY';
  content.appendChild(div);
}

function finish() {
  // If paused (admin), wait until unpaused
  if (stateRef && stateRef.paused) {
    setTimeout(() => finish(), 100);
    return;
  }
  if (overlayEl) overlayEl.classList.add('hidden');
  if (callback) callback();
  callback = null;
  stateRef = null;
}
