/**
 * Jobs window: shows currently unlocked job types and rewards.
 */
import { JOB_TYPES, buildJobPool } from '../jobs.js';

let listEl = null;
let prevHash = '';

/** Init DOM refs. */
export function initJobsDom() {
  listEl = document.getElementById('jobs-list');
}

/** Icons per variant. */
const VARIANT_ICON = { mail: '✉', web: '🌐', dns: '🔗' };

/**
 * Render the jobs list based on unlocked pool.
 * @param {object} state
 */
export function renderJobs(state) {
  if (!listEl) return;
  const pool = buildJobPool(state.day, state.upgrades);
  const hash = pool.map((j) => j.id).join(',');
  if (hash === prevHash) return;
  prevHash = hash;

  // Group by variant to show reward ranges
  const groups = new Map();
  for (const j of pool) {
    const v = j.variant;
    if (!groups.has(v)) groups.set(v, []);
    groups.get(v).push(j);
  }

  let html = '<table class="jobs-table">';
  for (const [variant, jobs] of groups) {
    const icon = VARIANT_ICON[variant] || '?';
    const symMin = Math.min(...jobs.map((j) => j.symbols));
    const symMax = Math.max(...jobs.map((j) => j.symbols));
    const rewMin = Math.min(...jobs.map((j) => j.rewardMin));
    const rewMax = Math.max(...jobs.map((j) => j.rewardMax));
    const symStr = symMin === symMax ? `${symMin} sym` : `${symMin}-${symMax} sym`;
    const rewStr = rewMin === rewMax ? `$${rewMin}` : `$${rewMin}-${rewMax}`;
    html += `<tr>`
      + `<td class="jobs-icon">${icon}</td>`
      + `<td class="jobs-name">${variant.toUpperCase()}</td>`
      + `<td class="jobs-sym">${symStr}</td>`
      + `<td class="jobs-reward">${rewStr}</td>`
      + `</tr>`;
  }
  html += '</table>';
  listEl.innerHTML = html;
}
