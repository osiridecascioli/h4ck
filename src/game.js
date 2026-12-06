/**
 * Game state initialization, memorize time, effects, update loop.
 */
import { getConfig } from './config/config.js';
import { generateTargets } from './systems/targets.js';
import { getMemorizeBonusMs } from './systems/upgrades.js';
import { TIMING } from './utils/constants.js';

// Re-export so existing imports from game.js don't break
export { startHack, selectOption, skipHack, skipMemorize, finishFeedback } from './systems/hack.js';
export { nextDay, endDayEarly, toggleRig } from './systems/day.js';

/**
 * Crea lo stato iniziale.
 */
export function createState() {
  return {
    money: 0,
    day: 1,
    actionsLeft: getConfig().days.actionsPerDay.default,
    actionsPerDay: getConfig().days.actionsPerDay.default,
    combo: 0,
    detection: 0,
    targets: generateTargets(),

    // Upgrade comprati
    upgrades: new Set(),

    // Hack attivo
    hack: null,

    // Rig aperto
    showRig: false,

    // Game over
    gameOver: false,

    // Effetti visivi
    effects: [],
    shakeTime: 0,
    flash: null,

    // Target list scroll offset (pixels)
    targetScroll: 0,

    // Day end overlay
    showDayEnd: false,

    // Input
    mouse: null,

    // Demo mode (admin toggle)
    demoMode: false,

    // Stats per report card
    stats: { earned: 0, spent: 0, hacked: 0, failed: 0, skipped: 0 },

    // Finale completato
    finaleComplete: false,

    // Hitbox (populate during render)
    targetBoxes: [],
    optionBoxes: [],
    buttons: {},
    rigBoxes: [],
  };
}

/** Resetta lo stato per ricominciare una nuova partita. */
export function resetGame(state) {
  const c = getConfig().days;
  state.money = 0; state.day = 1;
  state.actionsLeft = c.actionsPerDay.default;
  state.actionsPerDay = c.actionsPerDay.default;
  state.combo = 0; state.detection = 0;
  state.upgrades.clear();
  state.targets = generateTargets(1, c.targetsPerDay.default);
  state.showDayEnd = false; state.showRig = false;
  state.gameOver = false; state.finaleComplete = false;
  state.hack = null; state.effects = [];
  state.stats = { earned: 0, spent: 0, hacked: 0, failed: 0, skipped: 0 };
  state.targetScroll = 0;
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
    x: 610,
    y: 150 + (offsetY || 0),
    vy: -1.5,
    alpha: 1.0,
    time: TIMING.flyDuration,
  });
}

/** Update loop. */
export function update(state, dt) {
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
