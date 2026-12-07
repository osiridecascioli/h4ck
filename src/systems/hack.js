/** Hack logic: start, select option, skip, feedback. */
import { getConfig } from '../config/config.js';
import { t } from '../config/i18n/i18n.js';
import { generateRound } from './pattern.js';
import { getComboMultiplier } from './combo.js';
import { computeMarkedWrong, computeHiddenOptions } from './exploit.js';
import { checkDayEnd, checkGameOver } from './day.js';
import { TIMING } from '../utils/constants.js';
import { getMemorizeTime, addFlyingText } from '../game.js';
import { startFinale, selectFinaleOption } from './finale.js';
import { getOptionsCap } from './day-config.js';
import { pushTickerNews } from '../ui/render-ticker.js';
import { makeDynamicNews } from '../ui/ticker-news.js';

/** Inietta una notizia dinamica nel ticker (success/fail/skip). */
function injectNews(state, job, result = 'success') {
  const vid = job.variant && job.variant.id;
  if (vid) { const n = makeDynamicNews(vid, job.name, result); if (n) pushTickerNews(state, n); }
}
/** Logga un hack nel hackLog. */
function logHack(s, job, result) {
  if (!s.hackLog) return;
  const v = job.variant || {};
  s.hackLog.push({ day: s.day, job: job.name, tier: v.tier || 0, variant: v.id || 'dayjob', result });
}

/** Inizia un hack su un job. */
export function startHack(state, jobIndex) {
  if (state.hack) return;
  if (state.showRig) return;
  const job = state.jobs[jobIndex];
  if (!job) return;

  if (job.isFinale) { startFinale(state, jobIndex); return; }
  if (job.isDayJob) {
    if (state.actionsLeft < (job.variant.actionCost || 1)) return;
    executeDayJob(state, job);
    return;
  }

  if (job.status !== 'available' && job.status !== 'skipped') return;
  const actionCost = (job.variant && job.variant.actionCost) || 1;
  if (state.actionsLeft < actionCost) return;
  const cap = getOptionsCap(state.day);
  const roundOpts = cap != null
    ? { ...job.variant, optionCount: Math.min(job.variant.optionCount || 3, cap) }
    : job.variant;
  const round = generateRound(roundOpts);
  const markedWrong = computeMarkedWrong(state, round);
  const hiddenOptions = computeHiddenOptions(state, round, markedWrong);
  state.hack = {
    jobIndex, job, round, feedback: null, phase: 'memorize',
    memorizeTimer: getMemorizeTime(state, job.variant),
    markedWrong, hiddenOptions,
  };
}

/** Day Job: reward immediato, no combo, no detection. */
function executeDayJob(state, job) {
  const reward = Math.round(job.reward * (state.demoMode ? getConfig().demo.rewardMultiplier : 1));
  state.money += reward;
  state.actionsLeft -= job.variant.actionCost || 1;
  state.flash = { color: 'green', time: TIMING.flashDuration };
  addFlyingText(state, `+$${reward}`, 'grayLight');
  if (state.stats) { state.stats.hacked += 1; state.stats.earned += reward; }
  logHack(state, job, 'success');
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
  h.feedback = { type: index === h.round.correctIndex ? 'correct' : 'wrong', index };
  setTimeout(() => finishFeedback(state), TIMING.newPatternDelay);
}
/** Skip: abbandona l'hack. */
export function skipHack(state) {
  const h = state.hack;
  if (!h || h.feedback || h.phase !== 'choose') return;

  const skipCost = (h.job.variant && h.job.variant.actionCost) || 1;
  state.actionsLeft -= skipCost;
  state.combo = 0;
  h.job.status = 'skipped';
  if (state.stats) state.stats.skipped += 1;
  logHack(state, h.job, 'skip');
  injectNews(state, h.job, 'skip');
  addFlyingText(state, t('feedback.skip'), 'grayLight');
  state.hack = null;
  checkDayEnd(state);
}

/** Salta il timer di memorizzazione (Space). */
export function skipMemorize(state) {
  const h = state.hack;
  if (!h || h.phase !== 'memorize') return;
  h.memorizeTimer = 0; h.phase = 'choose';
}
/** Dopo il feedback, risolvi l'esito. */
export function finishFeedback(state) {
  const h = state.hack;
  if (!h) return;

  const wasCorrect = h.feedback && h.feedback.type === 'correct';
  h.feedback = null;
  const actionCost = (h.job.variant && h.job.variant.actionCost) || 1;
  if (wasCorrect) {
    state.combo += 1;
    const mult = getComboMultiplier(state.combo, state.upgrades);
    const demoMult = state.demoMode ? getConfig().demo.rewardMultiplier : 1;
    const reward = Math.round(h.job.reward * mult * demoMult);
    state.money += reward;
    state.actionsLeft -= actionCost;
    state.flash = { color: 'green', time: TIMING.flashDuration };
    addFlyingText(state, `+$${reward}`, 'green');
    if (mult > 1) addFlyingText(state, `x${mult} COMBO`, 'yellow', 40);
    h.job.status = 'hacked';
    if (state.stats) { state.stats.hacked += 1; state.stats.earned += reward; }
    logHack(state, h.job, 'success');
    injectNews(state, h.job);
    state.hack = null;
    checkDayEnd(state);
  } else {
    const tier = h.job.variant ? h.job.variant.tier : 1;
    state.detection += tier;
    if (state.detGainedToday != null) state.detGainedToday += tier;
    state.actionsLeft -= actionCost;
    state.combo = 0;
    state.shakeTime = TIMING.shakeDecay;
    state.flash = { color: 'magenta', time: TIMING.flashDuration };
    addFlyingText(state, t('feedback.failedDet', { det: tier }), 'magenta');
    h.job.status = 'failed';
    if (state.stats) state.stats.failed += 1;
    logHack(state, h.job, 'fail');
    injectNews(state, h.job, 'fail');
    state.hack = null;

    if (checkGameOver(state)) return;
    checkDayEnd(state);
  }
}
