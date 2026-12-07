/** Input handling: click, keyboard, rig navigation. */
import { startHack, selectOption, skipHack, skipMemorize, nextDay, endDayEarly, toggleRig, resetGame } from './game.js';
import { buyUpgrade } from './systems/upgrades.js';
import { hitTest } from './ui/render-utils.js';
import { toggleAdmin, handleAdminClick } from './ui/admin-panel.js';
import { switchLanguage, getCurrentLang } from './config/i18n/i18n.js';
import { initAudio, playBootSequence } from './audio.js';
export { updateCursor } from './input-cursor.js';

/** Salta la splash e passa al gameplay. */
function skipSplash(state) {
  state.phase = 'gameplay';
  state.splash = null;
  state.startTime = Date.now();
  playBootSequence();
}

/** Gestisce click sul canvas. */
export function handleClick(state, mx, my) {
  initAudio();
  if (state.phase === 'splash') { skipSplash(state); return; }

  // Lingua — sempre cliccabile
  if (state.buttons.langSwitch && hitTest(mx, my, state.buttons.langSwitch)) {
    const next = getCurrentLang() === 'en' ? 'it' : 'en';
    switchLanguage(next);
    return;
  }
  if (state.gameOver || state.finaleComplete) {
    if (state.buttons.restart && hitTest(mx, my, state.buttons.restart)) resetGame(state);
    if (handleAdminClick(state, mx, my)) return;
    return;
  }
  if (handleAdminClick(state, mx, my)) return;

  if (state.showRig) {
    for (const b of state.rigBoxes) {
      if (hitTest(mx, my, b)) { buyUpgrade(state, b.id); return; }
    }
    state.showRig = false;
    return;
  }

  if (state.showDayEnd) {
    if (hitTest(mx, my, state.buttons.nextDay)) { nextDay(state); return; }
    if (hitTest(mx, my, state.buttons.dayEndRig)) { state.showRig = !state.showRig; return; }
    return;
  }

  if (!state.hack) {
    for (const b of state.jobBoxes) {
      if (hitTest(mx, my, b)) { startHack(state, b.index); return; }
    }
    if (hitTest(mx, my, state.buttons.endDay)) { endDayEarly(state); return; }
    if (hitTest(mx, my, state.buttons.rigTab)) { toggleRig(state); return; }
  } else if (state.hack.phase === 'memorize') {
    if (hitTest(mx, my, state.buttons.skipMemo)) { skipMemorize(state); return; }
  } else if (!state.hack.feedback) {
    for (const b of state.optionBoxes) {
      if (hitTest(mx, my, b)) { selectOption(state, b.index); return; }
    }
    if (hitTest(mx, my, state.buttons.skip)) { skipHack(state); return; }
  }
}

/** Navigazione RIG con frecce. */
function handleRigNav(state, e) {
  const grid = state.rigGrid;
  if (!grid || grid.length === 0) return;
  const cur = state.rigCursor || { cat: 0, node: 0 };
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    cur.cat = (cur.cat + dir + grid.length) % grid.length;
    cur.node = Math.min(cur.node, grid[cur.cat].nodes.length - 1);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const dir = e.key === 'ArrowDown' ? 1 : -1;
    const max = grid[cur.cat].nodes.length;
    cur.node = (cur.node + dir + max) % max;
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    const u = grid[cur.cat] && grid[cur.cat].nodes[cur.node];
    if (u) buyUpgrade(state, u.id);
    return;
  } else { return; }
  e.preventDefault();
  state.rigCursor = cur;
}

/** Gestisce keydown. */
export function handleKeydown(state, e) {
  initAudio();
  if (state.phase === 'splash') {
    if (['Alt', 'Control', 'Meta', 'Shift', 'Tab'].includes(e.key)) return;
    skipSplash(state); return;
  }
  if (e.key === 'F2') { e.preventDefault(); toggleAdmin(); return; }
  if (state.gameOver || state.finaleComplete) {
    if (e.key === 'Enter' || e.key === ' ') resetGame(state);
    return;
  }

  if (e.key === 'Tab') {
    e.preventDefault();
    if (state.showDayEnd) state.showRig = !state.showRig;
    else toggleRig(state);
    return;
  }

  if (state.showRig) {
    if (e.key === 'Escape') { state.showRig = false; state.rigCursor = null; return; }
    handleRigNav(state, e);
    return;
  }

  if (state.showDayEnd) {
    if (e.key === 'Enter' || e.key === ' ') nextDay(state);
    return;
  }

  if (e.key === ' ' && state.hack && state.hack.phase === 'memorize') {
    e.preventDefault(); skipMemorize(state); return;
  }
  if ((e.key === 's' || e.key === 'S') && state.hack && !state.hack.feedback) {
    skipHack(state); return;
  }
  if ((e.key === 'e' || e.key === 'E') && !state.hack) {
    endDayEarly(state); return;
  }

  const n = parseInt(e.key, 10);
  if (isNaN(n) || n < 1) return;
  if (!state.hack) {
    if (n >= 1 && n <= state.jobs.length) startHack(state, n - 1);
  } else if (!state.hack.feedback) {
    if (n >= 1 && n <= state.hack.round.options.length) selectOption(state, n - 1);
  }
}
