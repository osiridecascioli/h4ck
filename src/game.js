/**
 * Game state initialization, memorize time, effects, update loop.
 */
import { getConfig } from './config/config.js';
import { generateJobs } from './systems/jobs.js';
import { getMemorizeBonusMs } from './systems/upgrades.js';
import { TIMING } from './utils/constants.js';
import { createSplashState, updateSplash } from './ui/render-splash.js';

// Re-export so existing imports from game.js don't break
export { startHack, selectOption, skipHack, skipMemorize, finishFeedback } from './systems/hack.js';
export { nextDay, endDayEarly, toggleRig } from './systems/day.js';

import { getActionsForDay, getJobsForDay } from './systems/day-config.js';

/**
 * Crea lo stato iniziale.
 */
export function createState() {
  return {
    money: 0,
    day: 1,
    actionsLeft: getActionsForDay(1),
    actionsPerDay: getActionsForDay(1),
    combo: 0,
    detection: 0,
    detGainedToday: 0,
    jobs: generateJobs(1, getJobsForDay(1)),

    // Upgrade comprati
    upgrades: new Set(),

    // Hack attivo
    hack: null,

    // Rig aperto
    showRig: false,

    // Splash screen (boot sequence)
    phase: 'splash',
    splash: createSplashState(),

    // Game over
    gameOver: false,

    // Effetti visivi
    effects: [],
    shakeTime: 0,
    flash: null,

    // Job list scroll offset (pixels)
    jobScroll: 0,

    // Day end overlay
    showDayEnd: false,

    // Input
    mouse: null,

    // Demo mode / auto-solve (admin toggles)
    demoMode: false,
    autoSolve: false,

    // Stats per report card
    stats: { earned: 0, spent: 0, hacked: 0, failed: 0, skipped: 0 },

    // Log per report dettagliato
    upgradeLog: [],  // { id, day, cost }
    hackLog: [],     // { day, job, tier, variant, result }

    // Finale completato
    finaleComplete: false,

    // Timestamp inizio partita (per playtime nel report)
    startTime: Date.now(),

    // Hitbox (populate during render)
    jobBoxes: [],
    optionBoxes: [],
    buttons: {},
    rigBoxes: [],
    rigCursor: null, // { cat: index, node: index } for arrow nav
  };
}

/** Resetta lo stato per ricominciare una nuova partita. */
export function resetGame(state) {
  state.money = 0; state.day = 1;
  state.actionsLeft = getActionsForDay(1);
  state.actionsPerDay = getActionsForDay(1);
  state.combo = 0; state.detection = 0; state.detGainedToday = 0;
  state.upgrades.clear();
  state.jobs = generateJobs(1, getJobsForDay(1));
  state.phase = 'gameplay'; state.splash = null;
  state.showDayEnd = false; state.showRig = false;
  state.gameOver = false; state.finaleComplete = false;
  state.hack = null; state.effects = [];
  state.stats = { earned: 0, spent: 0, hacked: 0, failed: 0, skipped: 0 };
  state.upgradeLog = [];
  state.hackLog = [];
  state.jobScroll = 0;
  state.startTime = Date.now();
}

/** Tempo memorize corrente in ms (variante base + bonus CPU). */
export function getMemorizeTime(state, variant) {
  const base = (variant && variant.memorizeMs) || getConfig().pattern.baseMemorizeMs;
  return base + getMemorizeBonusMs(state.upgrades);
}

/** Aggiunge un testo volante. */
export function addFlyingText(state, text, color, offsetY) {
  state.effects.push({
    text,
    color,
    x: 862,
    y: 180 + (offsetY || 0),
    vy: -1.5,
    alpha: 1.0,
    time: TIMING.flyDuration,
  });
}

/** Update loop. */
export function update(state, dt) {
  if (state.phase === 'splash') { updateSplash(state.splash, dt); return; }
  const h = state.hack;
  if (h && h.phase === 'memorize') {
    h.memorizeTimer -= dt;
    if (h.memorizeTimer <= 0) {
      h.phase = 'choose';
    }
  }

  if (state.shakeTime > 0) {
    state.shakeTime = Math.max(0, state.shakeTime - dt);
  }
  if (state.flash) {
    state.flash.time -= dt;
    if (state.flash.time <= 0) state.flash = null;
  }
  for (let i = state.effects.length - 1; i >= 0; i--) {
    const e = state.effects[i];
    e.time -= dt;
    e.y += e.vy * (dt / 16);
    e.alpha = Math.max(0, e.time / TIMING.flyDuration);
    if (e.time <= 0) state.effects.splice(i, 1);
  }
}
