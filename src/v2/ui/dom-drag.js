/**
 * Window dragging for phases 1-2.
 * Title-bar mousedown → track mouse → move window.
 * Phase 3 windows (inside dual-frame) are excluded.
 * Accounts for CSS transform scaling on #v2-root.
 */

/** IDs of windows that should NOT be draggable (phase 3, fixed layout). */
const FIXED = new Set(['fleet-window', 'detail-window', 'feed-window']);

let dragging = null; // { el, startX, startY, origLeft, origTop }

/**
 * Init drag for all terminal windows inside #desktop.
 * Call once after DOM is ready.
 * @param {object} state - game state (for z-index)
 */
export function initDragDom(state) {
  const root = document.getElementById('v2-root');
  const desktop = document.getElementById('desktop');
  if (!desktop || !root) return;

  desktop.addEventListener('mousedown', (e) => {
    const bar = e.target.closest('.title-bar');
    if (!bar) return;
    const win = bar.closest('.terminal-window');
    if (!win || FIXED.has(win.id)) return;
    if (getComputedStyle(win).position !== 'absolute') return;

    e.preventDefault();
    state.topZ += 1;
    win.style.zIndex = state.topZ;

    dragging = {
      el: win,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: win.offsetLeft,
      origTop: win.offsetTop,
      scale: root.getBoundingClientRect().width / 1280,
    };
  });

  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dx = (e.clientX - dragging.startX) / dragging.scale;
    const dy = (e.clientY - dragging.startY) / dragging.scale;
    dragging.el.style.left = `${dragging.origLeft + dx}px`;
    dragging.el.style.top = `${dragging.origTop + dy}px`;
  });

  document.addEventListener('mouseup', () => {
    dragging = null;
  });
}
