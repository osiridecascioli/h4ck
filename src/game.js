import { generateRound } from './systems/pattern.js';
import { generateTargets, randomReward } from './systems/targets.js';
import { getComboMultiplier } from './systems/combo.js';
import {
  getMemorizeBonusMs,
  getDetectionMax,
  getDailyDetectionDelta,
  getAutoHackInfo,
  getExploitMarkedCount,
  getExploitReduceCount,
  getTargetPoolSize,
} from './systems/upgrades.js';
import { TIMING, DAY, DETECTION } from './utils/constants.js';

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
    // { targetIndex, target, round, feedback, phase, memorizeTimer, markedWrong, hiddenOptions }

    // Skill tree aperto
    showSkillTree: false,

    // Game over
    gameOver: false,

    // Effetti visivi
    effects: [], // { type, text, x, y, vy, alpha, color, time }
    shakeTime: 0,
    flash: null, // { color, time }

    // Target list scroll offset (pixels)
    targetScroll: 0,

    // Day end overlay
    showDayEnd: false,

    // Input
    mouse: null, // { x, y } or null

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
  // Solo available e skipped sono selezionabili (non auto-hacked, hacked, failed)
  if (target.status !== 'available' && target.status !== 'skipped') return;
  const actionCost = (target.variant && target.variant.actionCost) || 1;
  if (state.actionsLeft < actionCost) return;

  const v = target.variant;
  const round = generateRound(v);

  // Exploit Kit: segna opzioni sbagliate ed eventualmente riducile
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

  // Prendi indici sbagliati, shuffla, prendi i primi 'count'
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

  // Nascondi opzioni sbagliate non già marcate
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
  // Non permettere click su opzioni nascoste
  if (h.hiddenOptions && h.hiddenOptions.has(index)) return;

  const correct = index === h.round.correctIndex;
  h.feedback = { type: correct ? 'correct' : 'wrong', index };

  setTimeout(() => finishFeedback(state), TIMING.newPatternDelay);
}

/** Skip: abbandona l'hack. Perdi azione e combo, detection invariata. */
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
    // Hack riuscito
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
    // Sbagliato — hack fallito, detection +1
    state.detection += 1;
    state.actionsLeft -= actionCost;
    state.combo = 0;
    state.shakeTime = TIMING.shakeDecay;
    state.flash = { color: 'magenta', time: TIMING.flashDuration };
    addFlyingText(state, 'FAILED +1 DET', 'magenta');
    h.target.status = 'failed';
    state.hack = null;

    // Check game over
    if (checkGameOver(state)) return;
    checkDayEnd(state);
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

/**
 * Controlla se detection ha raggiunto il max → game over.
 * @returns {boolean}
 */
function checkGameOver(state) {
  const max = getDetectionMax(state.upgrades);
  if (state.detection >= max) {
    state.gameOver = true;
    return true;
  }
  return false;
}

/** Avanza al giorno successivo. */
export function nextDay(state) {
  // Detection giornaliera
  const delta = getDailyDetectionDelta(state.upgrades);
  state.detection = Math.max(0, state.detection + delta);

  // Check game over da detection giornaliera
  if (checkGameOver(state)) return;

  state.day += 1;
  state.actionsLeft = state.actionsPerDay;
  state.combo = 0;
  const poolSize = getTargetPoolSize(state.upgrades);
  state.targets = generateTargets(state.day, poolSize);

  // Auto-hack da Scripts — segna target nel pool come auto-hacked
  runAutoHacks(state);
  state.showDayEnd = false;
  state.showSkillTree = false;
  state.hack = null;
  state.targetScroll = 0;
}

/**
 * Esegue auto-hack da Scripts a inizio giorno.
 * Segna target tier 1 nel pool come 'auto-hacked' e aggiunge il reward.
 */
function runAutoHacks(state) {
  const { count, rewardPct } = getAutoHackInfo(state.upgrades);
  if (count <= 0) return;

  let done = 0;
  for (const t of state.targets) {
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
}

/** Toggle skill tree. */
export function toggleSkillTree(state) {
  if (state.hack) return;
  if (state.showDayEnd) return;
  if (state.gameOver) return;
  state.showSkillTree = !state.showSkillTree;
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
