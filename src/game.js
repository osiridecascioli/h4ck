/**
 * Game state, hack logic, update loop.
 */
import { generateRound } from './systems/pattern.js';
import { generateTargets } from './systems/targets.js';
import { getComboMultiplier } from './systems/combo.js';
import {
  getMemorizeBonusMs,
  getExploitMarkedCount,
  getExploitReduceCount,
} from './systems/upgrades.js';
import { checkDayEnd, checkGameOver } from './systems/day.js';
import { TIMING, DAY } from './utils/constants.js';

// Re-export day functions so main.js imports don't break
export { nextDay, endDayEarly, toggleSkillTree } from './systems/day.js';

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
    detection: 0,
    targets: generateTargets(),

    // Upgrade comprati
    upgrades: new Set(),

    // Hack attivo (null = idle, mostra "select target")
    hack: null,

    // Skill tree aperto
    showSkillTree: false,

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

    // Hitbox (populate during render)
    targetBoxes: [],
    optionBoxes: [],
    buttons: {},
    skillTreeBoxes: [],
  };
}

/** Inizia un hack su un target. */
export function startHack(state, targetIndex) {
  if (state.hack) return;
  if (state.showSkillTree) return;
  const target = state.targets[targetIndex];
  if (!target) return;
  if (target.status !== 'available' && target.status !== 'skipped') return;
  const actionCost = (target.variant && target.variant.actionCost) || 1;
  if (state.actionsLeft < actionCost) return;

  const v = target.variant;
  const round = generateRound(v);

  const markedWrong = computeMarkedWrong(state, round);
  const hiddenOptions = computeHiddenOptions(state, round, markedWrong);

  state.hack = {
    targetIndex,
    target,
    round,
    feedback: null,
    phase: 'memorize',
    memorizeTimer: getMemorizeTime(state, v),
    markedWrong,
    hiddenOptions,
  };
}

/**
 * Calcola quali opzioni sbagliate evidenziare (Exploit v1).
 * @returns {Set<number>}
 */
function computeMarkedWrong(state, round) {
  const count = getExploitMarkedCount(state.upgrades);
  const marked = new Set();
  if (count <= 0) return marked;

  const wrongIndices = [];
  for (let i = 0; i < round.options.length; i++) {
    if (i !== round.correctIndex) wrongIndices.push(i);
  }
  for (let i = wrongIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
  }
  for (let i = 0; i < Math.min(count, wrongIndices.length); i++) {
    marked.add(wrongIndices[i]);
  }
  return marked;
}

/**
 * Calcola quali opzioni nascondere (Exploit v2).
 * @returns {Set<number>}
 */
function computeHiddenOptions(state, round, alreadyMarked) {
  const count = getExploitReduceCount(state.upgrades);
  const hidden = new Set();
  if (count <= 0) return hidden;

  const candidates = [];
  for (let i = 0; i < round.options.length; i++) {
    if (i !== round.correctIndex && !alreadyMarked.has(i)) candidates.push(i);
  }
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  for (let i = 0; i < Math.min(count, candidates.length); i++) {
    hidden.add(candidates[i]);
  }
  return hidden;
}

/** Seleziona un'opzione pattern. */
export function selectOption(state, index) {
  const h = state.hack;
  if (!h || h.feedback || h.phase !== 'choose') return;
  if (h.hiddenOptions && h.hiddenOptions.has(index)) return;

  const correct = index === h.round.correctIndex;
  h.feedback = { type: correct ? 'correct' : 'wrong', index };

  setTimeout(() => finishFeedback(state), TIMING.newPatternDelay);
}

/** Skip: abbandona l'hack. */
export function skipHack(state) {
  const h = state.hack;
  if (!h || h.feedback || h.phase !== 'choose') return;

  const skipCost = (h.target.variant && h.target.variant.actionCost) || 1;
  state.actionsLeft -= skipCost;
  state.combo = 0;
  h.target.status = 'skipped';
  addFlyingText(state, 'SKIP', 'grayLight');
  state.hack = null;
  checkDayEnd(state);
}

/** Salta il timer di memorizzazione (Space). */
export function skipMemorize(state) {
  const h = state.hack;
  if (!h || h.phase !== 'memorize') return;
  h.memorizeTimer = 0;
  h.phase = 'choose';
}

/** Dopo il feedback, risolvi l'esito. */
export function finishFeedback(state) {
  const h = state.hack;
  if (!h) return;

  const wasCorrect = h.feedback && h.feedback.type === 'correct';
  h.feedback = null;

  const actionCost = (h.target.variant && h.target.variant.actionCost) || 1;

  if (wasCorrect) {
    state.combo += 1;
    const mult = getComboMultiplier(state.combo, state.upgrades);
    const reward = Math.round(h.target.reward * mult);
    state.money += reward;
    state.actionsLeft -= actionCost;
    state.flash = { color: 'green', time: TIMING.flashDuration };
    addFlyingText(state, `+$${reward}`, 'green');
    if (mult > 1) {
      addFlyingText(state, `x${mult} COMBO`, 'yellow', 40);
    }
    h.target.status = 'hacked';
    state.hack = null;
    checkDayEnd(state);
  } else {
    state.detection += 1;
    state.actionsLeft -= actionCost;
    state.combo = 0;
    state.shakeTime = TIMING.shakeDecay;
    state.flash = { color: 'magenta', time: TIMING.flashDuration };
    addFlyingText(state, 'FAILED +1 DET', 'magenta');
    h.target.status = 'failed';
    state.hack = null;

    if (checkGameOver(state)) return;
    checkDayEnd(state);
  }
}

/** Tempo memorize corrente in ms (variante base + bonus CPU). */
export function getMemorizeTime(state, variant) {
  const base = (variant && variant.memorizeMs) || BASE_MEMORIZE_MS;
  return base + getMemorizeBonusMs(state.upgrades);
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
