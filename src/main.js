import { createState, startHack, selectOption, skipHack, nextDay, endDayEarly, update } from './game.js';
import { buyUpgrade, UPGRADE_DEFS } from './systems/upgrades.js';
import { render } from './ui/render.js';
import { CANVAS } from './utils/constants.js';
import { hitTest } from './ui/render-utils.js';
import { toggleAdmin, handleAdminClick } from './ui/admin-panel.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const state = createState();

// --- Mouse move (hover + cursor) ---
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  state.mouse = {
    x: (e.clientX - rect.left) * (CANVAS.width / rect.width),
    y: (e.clientY - rect.top) * (CANVAS.height / rect.height),
  };
  updateCursor(state);
});
canvas.addEventListener('mouseleave', () => {
  state.mouse = null;
  canvas.style.cursor = 'default';
});

/** Aggiorna il cursore in base a cosa si sta hovering. */
function updateCursor(state) {
  const mx = state.mouse.x;
  const my = state.mouse.y;
  let pointer = false;

  if (state.showDayEnd) {
    // Upgrade boxes
    if (state.upgradeBoxes) {
      for (const b of state.upgradeBoxes) {
        if (hitTest(mx, my, b)) {
          const def = UPGRADE_DEFS.find((u) => u.id === b.id);
          if (def && state.money >= def.cost) pointer = true;
          break;
        }
      }
    }
    if (!pointer && hitTest(mx, my, state.buttons.nextDay)) pointer = true;
  } else if (!state.hack) {
    // Target selection — only clickable targets
    for (const b of state.targetBoxes) {
      if (hitTest(mx, my, b)) {
        const t = state.targets[b.index];
        const st = t.status || 'available';
        const selectable = (st === 'available' || st === 'skipped');
        if (selectable && state.actionsLeft > 0) pointer = true;
        break;
      }
    }
    if (!pointer && hitTest(mx, my, state.buttons.endDay)) pointer = true;
  } else if (!state.hack.feedback) {
    // Hack phase — options and skip
    for (const b of state.optionBoxes) {
      if (hitTest(mx, my, b)) { pointer = true; break; }
    }
    if (!pointer && hitTest(mx, my, state.buttons.skip)) pointer = true;
  }

  canvas.style.cursor = pointer ? 'pointer' : 'default';
}

// --- Click ---
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (CANVAS.width / rect.width);
  const my = (e.clientY - rect.top) * (CANVAS.height / rect.height);

  if (handleAdminClick(state, mx, my)) return;

  if (state.showDayEnd) {
    if (state.upgradeBoxes) {
      for (const b of state.upgradeBoxes) {
        if (hitTest(mx, my, b)) { buyUpgrade(state, b.id); return; }
      }
    }
    if (hitTest(mx, my, state.buttons.nextDay)) nextDay(state);
    return;
  }

  if (!state.hack) {
    for (const b of state.targetBoxes) {
      if (hitTest(mx, my, b)) { startHack(state, b.index); return; }
    }
    if (hitTest(mx, my, state.buttons.endDay)) { endDayEarly(state); return; }
  } else if (!state.hack.feedback) {
    for (const b of state.optionBoxes) {
      if (hitTest(mx, my, b)) { selectOption(state, b.index); return; }
    }
    if (hitTest(mx, my, state.buttons.skip)) { skipHack(state); return; }
  }
});

// --- Keyboard ---
window.addEventListener('keydown', (e) => {
  if (e.key === 'F2') { e.preventDefault(); toggleAdmin(); return; }

  if (state.showDayEnd) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === '1') nextDay(state);
    return;
  }

  if ((e.key === 's' || e.key === 'S') && state.hack && !state.hack.feedback) {
    skipHack(state);
    return;
  }

  const n = parseInt(e.key, 10);
  if (isNaN(n) || n < 1) return;

  if (!state.hack) {
    if (n >= 1 && n <= state.targets.length) startHack(state, n - 1);
  } else if (!state.hack.feedback) {
    if (n >= 1 && n <= state.hack.round.options.length) selectOption(state, n - 1);
  }
});

// --- Loop ---
let lastTime = performance.now();
function gameLoop(ts) {
  const dt = ts - lastTime;
  lastTime = ts;
  update(state, dt);
  render(state, ctx);
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);
