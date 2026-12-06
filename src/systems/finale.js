/**
 * Finale hack: multi-round escalating difficulty.
 * MEGACORP_MAINFRAME — 4 round, errore = +1 det ma si continua.
 */
import { getConfig } from '../config/config.js';
import { t } from '../config/i18n/i18n.js';
import { generateRound } from './pattern.js';
import { computeMarkedWrong, computeHiddenOptions } from './exploit.js';
import { checkGameOver } from './day.js';
import { TIMING } from '../utils/constants.js';
import { getMemorizeTime, addFlyingText } from '../game.js';

/** Round definitions dal config (con similarOptions: true default). */
function getFinaleRounds() {
  return getConfig().finale.rounds.map((r) => ({
    symbolCount: r.symbols, optionCount: r.options,
    similarOptions: true, memorizeMs: r.memorizeMs,
  }));
}

/**
 * Inizia il finale hack.
 * @returns {boolean} true se iniziato
 */
export function startFinale(state, targetIndex) {
  if (state.hack) return false;
  const target = state.targets[targetIndex];
  if (!target || !target.isFinale) return false;
  if (target.status !== 'available') return false;

  const roundDef = getFinaleRounds()[0];
  const round = generateRound(roundDef);
  const markedWrong = computeMarkedWrong(state, round);
  const hiddenOptions = computeHiddenOptions(state, round, markedWrong);

  state.hack = {
    targetIndex,
    target,
    round,
    feedback: null,
    phase: 'memorize',
    memorizeTimer: getMemorizeTime(state, roundDef),
    markedWrong,
    hiddenOptions,
    // Finale-specific
    isFinale: true,
    finaleRound: 0,
    totalRounds: getFinaleRounds().length,
    finaleErrors: 0,
  };

  // Costa tutte le azioni
  state.actionsLeft = 0;
  return true;
}

/**
 * Gestisce il feedback di un round finale.
 * Corretto → prossimo round o vittoria.
 * Sbagliato → detection +1, continua (se non game over).
 */
export function finishFinaleFeedback(state) {
  const h = state.hack;
  if (!h || !h.isFinale) return;

  const wasCorrect = h.feedback && h.feedback.type === 'correct';
  h.feedback = null;

  if (wasCorrect) {
    state.flash = { color: 'green', time: TIMING.flashDuration };
    addFlyingText(state, `ROUND ${h.finaleRound + 1}/${h.totalRounds} ✓`, 'green');

    h.finaleRound += 1;

    if (h.finaleRound >= h.totalRounds) {
      // VITTORIA
      const reward = h.target.reward || 0;
      state.money += reward;
      if (state.stats) { state.stats.hacked += 1; state.stats.earned += reward; }
      addFlyingText(state, `+$${reward}`, 'green', 40);
      h.target.status = 'hacked';
      state.hack = null;
      state.finaleComplete = true;
      return;
    }

    // Prossimo round
    const roundDef = getFinaleRounds()[h.finaleRound];
    h.round = generateRound(roundDef);
    h.markedWrong = computeMarkedWrong(state, h.round);
    h.hiddenOptions = computeHiddenOptions(state, h.round, h.markedWrong);
    h.phase = 'memorize';
    h.memorizeTimer = getMemorizeTime(state, roundDef);
  } else {
    // Sbagliato — detection +1 ma si continua
    state.detection += 1;
    h.finaleErrors += 1;
    state.shakeTime = TIMING.shakeDecay;
    state.flash = { color: 'magenta', time: TIMING.flashDuration };
    addFlyingText(state, t('feedback.detUp'), 'magenta');

    if (checkGameOver(state)) {
      // Detection max → fallito, ritenta domani
      h.target.status = 'available';
      state.hack = null;
      return;
    }

    // Continua lo stesso round
    h.phase = 'memorize';
    h.memorizeTimer = getMemorizeTime(state, getFinaleRounds()[h.finaleRound]);
  }
}

/**
 * Seleziona opzione durante il finale.
 */
export function selectFinaleOption(state, index) {
  const h = state.hack;
  if (!h || !h.isFinale || h.feedback || h.phase !== 'choose') return;

  const correct = index === h.round.correctIndex;
  h.feedback = { type: correct ? 'correct' : 'wrong', index };

  setTimeout(() => finishFinaleFeedback(state), TIMING.newPatternDelay);
}
