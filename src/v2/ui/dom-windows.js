/**
 * DOM window & icon visibility sync.
 * Maps state.windows/icons/wallet to DOM hidden classes.
 */

/** Map of window IDs → DOM element IDs. */
const WIN_MAP = {
  hackSession: 'hack-session',
  exploitRunner: 'exploit-runner',
  activityLog: 'activity-log',
};

/** Previous state for diff-based updates. */
const prev = {};

/**
 * Sync window/icon/widget visibility from state to DOM.
 * Called every frame — uses diffing to avoid DOM thrashing.
 * @param {object} state
 */
export function syncWindows(state) {
  // Windows
  for (const [key, elId] of Object.entries(WIN_MAP)) {
    const visible = state.windows[key];
    if (prev[key] !== visible) {
      const el = document.getElementById(elId);
      if (el) el.classList.toggle('hidden', !visible);
      prev[key] = visible;
    }
  }

  // Wallet widget
  if (prev.walletVisible !== state.walletVisible) {
    const el = document.getElementById('wallet-window');
    if (el) el.classList.toggle('hidden', !state.walletVisible);
    prev.walletVisible = state.walletVisible;
  }

  // Wallet amount (with flash animation on change)
  if (prev.walletMoney !== state.money) {
    const el = document.getElementById('wallet-amount');
    if (el) {
      el.textContent = `$${state.money}`;
      el.classList.remove('updating');
      // Force reflow to restart animation
      void el.offsetWidth;
      el.classList.add('updating');
    }
    prev.walletMoney = state.money;
  }

  // Calendar
  if (prev.day !== state.day) {
    const el = document.getElementById('cal-day');
    if (el) el.textContent = `DAY ${state.day}`;
    prev.day = state.day;
  }

  // Timer visibility (only during hacking)
  const timerVisible = state.phase === 'hacking';
  if (prev.timerVisible !== timerVisible) {
    const bar = document.getElementById('timer-bar');
    const txt = document.getElementById('timer-text');
    if (bar) bar.classList.toggle('hidden', !timerVisible);
    if (txt) txt.classList.toggle('hidden', !timerVisible);
    prev.timerVisible = timerVisible;
  }

  // Unlockable desktop icons
  syncIcon('icon-activity', state.icons.activityLog);
  syncIcon('icon-shop', state.icons.shop);
}

/** Toggle a desktop icon's visibility. */
function syncIcon(elId, visible) {
  if (prev[elId] !== visible) {
    const el = document.getElementById(elId);
    if (el) el.classList.toggle('hidden', !visible);
    prev[elId] = visible;
  }
}
