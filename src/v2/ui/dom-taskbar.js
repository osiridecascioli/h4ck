/**
 * Taskbar: shows minimized windows as restore buttons.
 * Appears at the bottom of #desktop when at least one window is minimized.
 */

/** Display labels for each minimizable window key. */
const WIN_LABELS = {
  hackSession: '💀 hack',
  activityLog: '📊 activity',
  shop: '🖥️ rig',
  jobs: '📋 jobs',
  miner: '⛏️ miner',
  botnet: '👾 botnet',
  fleet: '🖥️ fleet',
  detail: '🔧 detail',
  feed: '📡 feed',
};

let taskbarEl = null;
let prevKey = '';

/**
 * Init taskbar DOM ref and wire up click handler.
 * @param {object} state
 */
export function initTaskbarDom(state) {
  taskbarEl = document.getElementById('taskbar');
  if (!taskbarEl) return;
  taskbarEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.taskbar-btn');
    if (!btn) return;
    const win = btn.dataset.win;
    if (state.windows[win] === 'minimized') {
      state.windows[win] = 'open';
    }
  });
}

/**
 * Render taskbar — rebuilds only when minimized set changes.
 * @param {object} state
 */
export function renderTaskbar(state) {
  if (!taskbarEl) return;

  const minimized = Object.keys(state.windows)
    .filter((k) => state.windows[k] === 'minimized' && WIN_LABELS[k]);

  const key = minimized.join(',');
  if (key === prevKey) return;
  prevKey = key;

  taskbarEl.innerHTML = '';

  for (const winKey of minimized) {
    const btn = document.createElement('button');
    btn.className = 'taskbar-btn';
    btn.dataset.win = winKey;
    btn.textContent = WIN_LABELS[winKey];
    taskbarEl.appendChild(btn);
  }
}
