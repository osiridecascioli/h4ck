/**
 * Window close and minimize handlers — extracted from input.js.
 */
import { endHack } from './day.js';

/**
 * Wire close (×) and minimize (—) buttons for all windows.
 * @param {object} state
 */
export function initWindowButtons(state) {
  // Window close buttons (X) — fully close
  document.querySelectorAll('.win-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.dataset.win;
      if (win === 'hackSession' && state.phase === 'hacking') {
        endHack(state);
      } else if (win === 'activityLog') {
        state.windows.activityLog = 'closed';
        state.activityClosedByUser = true;
      } else if (win === 'shop') {
        state.windows.shop = 'closed';
      } else if (win === 'miner') {
        state.windows.miner = 'closed';
        state.minerLog = [];
      } else if (win === 'jobs') {
        state.windows.jobs = 'closed';
      } else if (win === 'botnet') {
        state.windows.botnet = 'closed';
      } else if (state.windows[win] != null) {
        state.windows[win] = 'closed';
      }
    });
  });

  // Window minimize buttons (—) — minimize (hide but keep state)
  document.querySelectorAll('.win-minimize').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.dataset.win;
      if (state.windows[win] === 'open') {
        state.windows[win] = 'minimized';
      }
    });
  });
}
