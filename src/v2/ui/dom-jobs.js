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

  let html = '';
  for (const [variant, jobs] of groups) {
    const icon = VARIANT_ICON[variant] || '?';
    const symMin = Math.min(...jobs.map((j) => j.symbols));
    const symMax = Math.max(...jobs.map((j) => j.symbols));
    const rewMin = Math.min(...jobs.map((j) => j.reward));
    const rewMax = Math.max(...jobs.map((j) => j.reward));
    const symStr = symMin === symMax ? `${symMin} sym` : `${symMin}-${symMax} sym`;
    const rewStr = rewMin === rewMax ? `$${rewMin}` : `$${rewMin}-${rewMax}`;
    html += `<div class="jobs-row">`
      + `<span class="jobs-icon">${icon}</span>`
      + `<span class="jobs-name">${variant.toUpperCase()}</span>`
      + `<span class="jobs-sym">${symStr}</span>`
      + `<span class="jobs-reward">${rewStr}</span>`
      + `</div>`;
  }
  listEl.innerHTML = html;
}
