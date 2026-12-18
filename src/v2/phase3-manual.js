/**
 * Phase 3 manual hack — Zero-Day direct damage to MEGACORP.
 * Reuses rhythm.js for sequence input; this module handles the reward.
 */
import CONFIG from './data/config.js';
import { FEED_CAP } from './data/feed-lines.js';

const P3 = CONFIG.phase3;

/** Zero-day job stub — reuses rhythm sequence system. */
const ZERO_DAY_JOB = {
  name: 'ZERO-DAY',
  type: { id: 'zero_day', variant: 'zero_day', symbols: 4, rewardMin: 0, rewardMax: 0 },
};

const ZD_LINES = [
  'injecting payload into MEGACORP core...',
  'buffer overflow on firewall gateway...',
  'privilege escalation — root access...',
  'exfiltrating auth tokens...',
  'deploying rootkit on MEGACORP node...',
  'SQL injection on internal DB...',
  'bypassing 2FA on admin panel...',
  'remote code execution confirmed...',
];

/**
 * Start manual hacking in phase 3.
 * Sets up rhythm state for zero-day sequences.
 * @param {object} state
 */
export function startManualHack(state) {
  state.phase3.manualHacking = true;
  state.job = ZERO_DAY_JOB;
  state.jobPool = null;
  state.dayHits = 0;
  state.flash = null;
  state.cooldown = 0;
}

/**
 * Stop manual hacking.
 * @param {object} state
 */
export function stopManualHack(state) {
  state.phase3.manualHacking = false;
  state.currentSymbol = null;
  state.sequence = [];
  state.seqIndex = 0;
  state.flash = null;
}

/**
 * Apply a completed manual hack sequence — deals damage to MEGACORP.
 * Called from rhythm.js when phase === 'phase3'.
 * @param {object} state
 */
export function applyManualHack(state) {
  const dmg = P3.manualHackDmg;
  const p3 = state.phase3;
  const mc = p3.megacorp;

  mc.damage += dmg;
  p3.manualHacks += 1;
  p3.manualHackDmgTotal += dmg;

  // Flash feedback (reuses rhythm flash system)
  state.flash = { type: 'correct', timer: 300, dmg };

  // Add to activity feed
  const line = `[MANUAL] ${pick(ZD_LINES)} — ${dmg} dmg`;
  p3.feed.push(line);
  if (p3.feed.length > FEED_CAP) p3.feed.shift();
  p3.feedTick++;

  // Respawn job for next sequence
  state.job = ZERO_DAY_JOB;
}

/** Pick a random element. */
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
