/**
 * Day progression: next day, auto-hack, day end, game over check.
 */
import { getConfig } from '../config/config.js';
import { generateJobs } from './jobs.js';
import { getActionsForDay, getJobsForDay } from './day-config.js';
import {
  getDetectionMax,
  getDailyDetectionDelta,
  getAutoHackInfo,
  getScannerBonus,
  getExtraActions,
  getUnlockedCategories,
} from './upgrades.js';
import { TIMING } from '../utils/constants.js';
import { playDayChange, playGameOverBad } from '../audio.js';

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

/**
 * Chiamato dopo ogni hack/skip. Non triggera più day-end automatico:
 * il giocatore resta in IDLE e preme E quando è pronto.
 */
export function checkDayEnd(state) {
  // Noop — il day-end è solo manuale via endDayEarly().
  // Manteniamo la funzione per non rompere i call-site.
}

/**
 * Controlla se detection ha raggiunto il max → game over.
 * @returns {boolean}
 */
export function checkGameOver(state) {
  const max = getDetectionMax(state.upgrades);
  if (state.detection >= max) {
    state.gameOver = true;
    playGameOverBad();
    return true;
  }
  return false;
}

/** Avanza al giorno successivo. */
export function nextDay(state) {
  // Detection sale nei giorni definiti da config.detection.growth
  const cfg = getConfig();
  const baseGrowth = state.demoMode
    ? (state.day % 2 === 1 && state.day >= cfg.demo.detGraceEnd ? 1 : 0)
    : (cfg.detection.growth[String(state.day)] || 0);
  if (baseGrowth > 0) {
    const delta = getDailyDetectionDelta(state.upgrades, baseGrowth);
    state.detection = Math.max(0, state.detection + delta);
  }

  // Check game over da detection giornaliera
  if (checkGameOver(state)) return;

  state.day += 1;
  playDayChange();
  const baseActions = getActionsForDay(state.day);
  const totalActions = baseActions + getExtraActions(state.upgrades);
  state.actionsPerDay = totalActions;
  state.actionsLeft = totalActions;
  state.combo = 0;
  state.detGainedToday = 0;
  const basePool = getJobsForDay(state.day);
  const poolSize = basePool + getScannerBonus(state.upgrades);
  state.jobs = generateJobs(state.day, poolSize, state.demoMode);

  // Auto-hack da Scripts
  runAutoHacks(state);
  state.showDayEnd = false;
  state.showRig = false;
  state.hack = null;
  state.jobScroll = 0;
}

/**
 * Esegue auto-hack da Scripts a inizio giorno.
 * Segna job tier 1 nel pool come 'auto-hacked' e aggiunge il reward.
 */
function runAutoHacks(state) {
  const { count, rewardPct } = getAutoHackInfo(state.upgrades);
  if (count <= 0) return;

  let done = 0;
  for (const t of state.jobs) {
    if (done >= count) break;
    if (t.status !== 'available') continue;
    if (t.variant.tier !== 1) continue;
    const reward = Math.round(t.reward * rewardPct);
    state.money += reward;
    t.status = 'auto-hacked';
    t.autoReward = reward;
    addFlyingText(state, `+$${reward} AUTO`, 'yellow', 20 + done * 30);
    done++;
  }
}

/** Termina il giorno anticipatamente. */
export function endDayEarly(state) {
  if (state.hack) return;
  state.showDayEnd = true;
  state.dayEndTime = performance.now();
}

/** Toggle rig. */
export function toggleRig(state) {
  if (state.hack) return;
  if (state.showDayEnd) return;
  if (state.gameOver) return;
  // RIG nella IDLE solo dal giorno 3+ (TAB bloccato prima)
  if (!state.showRig && state.day < 3) return;
  if (!state.showRig && getUnlockedCategories(state.day, state.demoMode).length === 0) return;
  state.showRig = !state.showRig;
  if (!state.showRig) state.rigCursor = null;
}
