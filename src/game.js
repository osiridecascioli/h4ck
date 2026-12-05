import { generateRound } from './systems/pattern.js';
import { generateTargets } from './systems/targets.js';
import { getComboMultiplier } from './systems/combo.js';
import { getMemorizeBonusMs } from './systems/upgrades.js';
import { PATTERN, TIMING, DAY } from './utils/constants.js';

/** Tempo memorize base in ms. */
const BASE_MEMORIZE_MS = 3000;

/**
 * Crea lo stato iniziale.
 */
export function createState() {
  return {
    money: 0,
    day: 1,
    actionsLeft: DAY.actionsPerDay,
    actionsPerDay: DAY.actionsPerDay,
    combo: 0,
    targets: generateTargets(),

    // Upgrade comprati
    upgrades: new Set(),

    // Hack attivo (null = idle, mostra "select target")
    hack: null,
    // { targetIndex, target, round, detection, feedback }

    // Effetti visivi
    effects: [], // { type, text, x, y, vy, alpha, color, time }
    shakeTime: 0,
    flash: null, // { color, time }

    // Day end overlay
    showDayEnd: false,

    // Input
    mouse: null, // { x, y } or null

    // Hitbox (populate during render)
    targetBoxes: [],
    optionBoxes: [],
    buttons: {},
  };
}

/** Inizia un hack su un target. */
export function startHack(state, targetIndex) {
  if (state.hack) return;
  if (state.actionsLeft <= 0) return;
  const target = state.targets[targetIndex];
  if (!target) return;

  const v = target.variant;
  state.hack = {
    targetIndex,
    target,
    round: generateRound(v),
    detection: 0,
    feedback: null,
    phase: 'memorize',
    memorizeTimer: getMemorizeTime(state, v),
  };
}

/** Seleziona un'opzione pattern. */
export function selectOption(state, index) {
  const h = state.hack;
  if (!h || h.feedback || h.phase !== 'choose') return;

  const correct = index === h.round.correctIndex;
  h.feedback = { type: correct ? 'correct' : 'wrong', index };

  setTimeout(() => finishFeedback(state), TIMING.newPatternDelay);
}

/** Skip: abbandona l'hack. Perdi azione e combo, detection invariata. */
export function skipHack(state) {
  const h = state.hack;
  if (!h || h.feedback || h.phase !== 'choose') return;

  state.actionsLeft -= 1;
  state.combo = 0;
  addFlyingText(state, 'SKIP', 'grayLight');
  state.hack = null;
  checkDayEnd(state);
}

/** Dopo il feedback, risolvi l'esito. */
export function finishFeedback(state) {
  const h = state.hack;
  if (!h) return;

  const wasCorrect = h.feedback && h.feedback.type === 'correct';
  h.feedback = null;

  if (wasCorrect) {
    // Hack riuscito
    state.combo += 1;
    const mult = getComboMultiplier(state.combo);
    const reward = Math.round(h.target.reward * mult);
    state.money += reward;
    state.actionsLeft -= 1;
    state.flash = { color: 'green', time: TIMING.flashDuration };
    addFlyingText(state, `+$${reward}`, 'green');
    if (mult > 1) {
      addFlyingText(state, `x${mult} COMBO`, 'yellow', 40);
    }
    state.hack = null;
    checkDayEnd(state);
  } else {
    // Sbagliato
    h.detection += 1;
    state.shakeTime = TIMING.shakeDecay;
    if (h.detection >= PATTERN.detectionMax) {
      // Detected — hack fallito
      state.actionsLeft -= 1;
      state.combo = 0;
      state.flash = { color: 'magenta', time: TIMING.flashDuration };
      addFlyingText(state, 'DETECTED', 'magenta');
      state.hack = null;
      checkDayEnd(state);
    } else {
      // Nuovo pattern, continua — torna in memorize
      const v = h.target.variant;
      h.round = generateRound(v);
      h.phase = 'memorize';
      h.memorizeTimer = getMemorizeTime(state, v);
    }
  }
}

/** Tempo memorize corrente in ms (variante base + bonus CPU). */
export function getMemorizeTime(state, variant) {
  const base = (variant && variant.memorizeMs) || BASE_MEMORIZE_MS;
  return base + getMemorizeBonusMs(state.upgrades);
}

function checkDayEnd(state) {
  if (state.actionsLeft <= 0) {
    state.showDayEnd = true;
  }
}

/** Avanza al giorno successivo. */
export function nextDay(state) {
  state.day += 1;
  state.actionsLeft = state.actionsPerDay;
  state.combo = 0;
  state.targets = generateTargets();
  state.showDayEnd = false;
  state.hack = null;
}

/** Termina il giorno anticipatamente. */
export function endDayEarly(state) {
  if (state.hack) return;
  state.showDayEnd = true;
}

/** Aggiunge un testo volante. */
function addFlyingText(state, text, color, offsetY) {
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
  // Memorize timer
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
