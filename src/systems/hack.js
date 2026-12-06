/**
 * Hack logic: start, select option, skip, feedback.
 */
import { getConfig } from '../config/config.js';
import { t } from '../config/i18n/i18n.js';
import { generateRound } from './pattern.js';
import { getComboMultiplier } from './combo.js';
import { computeMarkedWrong, computeHiddenOptions } from './exploit.js';
import { checkDayEnd, checkGameOver } from './day.js';
import { TIMING } from '../utils/constants.js';
import { getMemorizeTime, addFlyingText } from '../game.js';
import { startFinale, selectFinaleOption } from './finale.js';

/** Inizia un hack su un target. */
export function startHack(state, targetIndex) {
  if (state.hack) return;
  if (state.showSkillTree) return;
  const target = state.targets[targetIndex];
  if (!target) return;

  // Finale target — logica separata
  if (target.isFinale) {
    startFinale(state, targetIndex);
    return;
  }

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

/** Seleziona un'opzione pattern. */
export function selectOption(state, index) {
  const h = state.hack;
  if (!h || h.feedback || h.phase !== 'choose') return;

  // Finale — logica separata
  if (h.isFinale) {
    selectFinaleOption(state, index);
    return;
  }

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
  if (state.stats) state.stats.skipped += 1;
  addFlyingText(state, t('feedback.skip'), 'grayLight');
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
    const demoMult = state.demoMode ? getConfig().demo.rewardMultiplier : 1;
    const reward = Math.round(h.target.reward * mult * demoMult);
    state.money += reward;
    state.actionsLeft -= actionCost;
    state.flash = { color: 'green', time: TIMING.flashDuration };
    addFlyingText(state, `+$${reward}`, 'green');
    if (mult > 1) {
      addFlyingText(state, `x${mult} COMBO`, 'yellow', 40);
    }
    h.target.status = 'hacked';
    if (state.stats) { state.stats.hacked += 1; state.stats.earned += reward; }
    state.hack = null;
    checkDayEnd(state);
  } else {
    state.detection += 1;
    state.actionsLeft -= actionCost;
    state.combo = 0;
    state.shakeTime = TIMING.shakeDecay;
    state.flash = { color: 'magenta', time: TIMING.flashDuration };
    addFlyingText(state, t('feedback.failed'), 'magenta');
    h.target.status = 'failed';
    if (state.stats) state.stats.failed += 1;
    state.hack = null;

    if (checkGameOver(state)) return;
    checkDayEnd(state);
  }
}
