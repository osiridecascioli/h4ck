/**
 * Phase 1-2 hack hit reward logic.
 * Extracted from rhythm.js to keep both files under 150 lines.
 */
import { rollReward, pickRandomJob } from './jobs.js';
import { logHack } from './data/run-log.js';
import {
  pickHackOp, addExploitLines,
  addEarningsLine, pushTickerNews,
} from './hack-log.js';
import { VPN_BONUS, getComboMultiplier } from './data/rhythm-data.js';

/**
 * Apply reward for a completed hack in phase 1-2.
 * @param {object} state
 */
export function applyHackReward(state) {
  const baseReward = state.job ? rollReward(state.job.type) : 50;
  const vpnLevel = state.upgrades ? state.upgrades.vpn : 0;
  const pipelineLevel = state.upgrades ? state.upgrades.pipeline : 0;
  const combo = getComboMultiplier(state.dayHits, pipelineLevel);
  const reward = Math.round(baseReward * VPN_BONUS[vpnLevel] * combo);
  const isBot = !!(state.upgrades && state.upgrades.botnet > 0
    && state.windows && state.windows.botnet !== 'closed');
  state.money += reward;
  state.dayMoney += reward;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300, reward, combo };
  if (isBot) {
    state.botnetJobCount = (state.botnetJobCount || 0) + 1;
    state.botnetIncome = (state.botnetIncome || 0) + reward;
  }

  pickHackOp(state);
  addExploitLines(state);
  addEarningsLine(state, reward, combo);
  pushTickerNews(state);
  if (state.job) logHack(state.day, state.job.type, state.job.name, true, reward, isBot);

  const prevId = state.job ? state.job.type.id : null;
  if (state.jobPool) {
    state.job = pickRandomJob(state.jobPool, prevId);
  }
}
