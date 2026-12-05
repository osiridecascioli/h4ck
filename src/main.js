import { createState, startHack, selectOption, skipHack, skipMemorize, nextDay, endDayEarly, toggleSkillTree, update } from './game.js';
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

// --- Mouse wheel (target list scroll) ---
canvas.addEventListener('wheel', (e) => {
  if (state.showSkillTree || state.showDayEnd || state.gameOver) return;
  if (!state.mouse || state.mouse.x > 280) return;
  e.preventDefault();
  state.targetScroll += e.deltaY > 0 ? 40 : -40;
  state.targetScroll = Math.max(0, state.targetScroll);
}, { passive: false });

// --- Scrollbar drag ---
let scrollDrag = null; // { startY, startScroll }

function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (CANVAS.width / rect.width),
    y: (e.clientY - rect.top) * (CANVAS.height / rect.height),
  };
}

canvas.addEventListener('mousedown', (e) => {
  if (state.showSkillTree || state.showDayEnd || state.gameOver) return;
  const sb = state.scrollBarThumb;
  if (!sb) return;
  const { x, y } = getCanvasCoords(e);
  if (hitTest(x, y, sb)) {
    scrollDrag = { startY: y, startScroll: state.targetScroll };
    e.preventDefault();
  }
});

window.addEventListener('mousemove', (e) => {
  if (!scrollDrag) return;
  const { y } = getCanvasCoords(e);
  const sb = state.scrollBarTrack;
  if (!sb) return;
  const dy = y - scrollDrag.startY;
  const scrollRange = sb.maxScroll;
  const trackRange = sb.trackH - sb.thumbH;
  if (trackRange <= 0) return;
  state.targetScroll = Math.max(0, Math.min(scrollRange,
    scrollDrag.startScroll + (dy / trackRange) * scrollRange));
});

window.addEventListener('mouseup', () => {
  scrollDrag = null;
});

/** Aggiorna il cursore in base a cosa si sta hovering. */
function updateCursor(state) {
  const mx = state.mouse.x;
  const my = state.mouse.y;
  let pointer = false;

  if (state.gameOver) {
    // Niente cliccabile
  } else if (state.showSkillTree) {
    for (const b of state.skillTreeBoxes) {
      if (hitTest(mx, my, b)) {
        const def = UPGRADE_DEFS.find((u) => u.id === b.id);
        if (def && !state.upgrades.has(def.id) && state.money >= def.cost) {
          pointer = true;
        }
        break;
      }
    }
  } else if (state.showDayEnd) {
    if (hitTest(mx, my, state.buttons.nextDay)) pointer = true;
    else if (hitTest(mx, my, state.buttons.dayEndSkillTree)) pointer = true;
  } else if (!state.hack) {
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
    if (!pointer && state.scrollBarThumb && hitTest(mx, my, state.scrollBarThumb)) pointer = true;
  } else if (!state.hack.feedback) {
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

  if (state.gameOver) return;
  if (handleAdminClick(state, mx, my)) return;

  // Skill tree click — buy upgrade or close on empty area
  if (state.showSkillTree) {
    for (const b of state.skillTreeBoxes) {
      if (hitTest(mx, my, b)) { buyUpgrade(state, b.id); return; }
    }
    // Click fuori dai nodi → chiudi
    state.showSkillTree = false;
    return;
  }

  if (state.showDayEnd) {
    if (hitTest(mx, my, state.buttons.nextDay)) { nextDay(state); return; }
    if (hitTest(mx, my, state.buttons.dayEndSkillTree)) { state.showSkillTree = !state.showSkillTree; return; }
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
  if (state.gameOver) return;
  if (e.key === 'F2') { e.preventDefault(); toggleAdmin(); return; }

  // Tab — skill tree toggle
  if (e.key === 'Tab') {
    e.preventDefault();
    // Allow Tab in day end overlay too
    if (state.showDayEnd) {
      state.showSkillTree = !state.showSkillTree;
    } else {
      toggleSkillTree(state);
    }
    return;
  }

  // Skill tree open — Escape to close
  if (state.showSkillTree) {
    if (e.key === 'Escape') { state.showSkillTree = false; }
    return;
  }

  if (state.showDayEnd) {
    if (e.key === 'Enter' || e.key === ' ') nextDay(state);
    return;
  }

  // Space — skip memorize timer
  if (e.key === ' ' && state.hack && state.hack.phase === 'memorize') {
    e.preventDefault();
    skipMemorize(state);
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
