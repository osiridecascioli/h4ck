/** Input handling: click, keyboard, cursor updates. */
import { startHack, selectOption, skipHack, skipMemorize, nextDay, endDayEarly, toggleRig, resetGame } from './game.js';
import { buyUpgrade, UPGRADE_DEFS } from './systems/upgrades.js';
import { hitTest } from './ui/render-utils.js';
import { toggleAdmin, handleAdminClick } from './ui/admin-panel.js';

/** Aggiorna il cursore in base a cosa si sta hovering. */
export function updateCursor(state, canvas) {
  if (!state.mouse) { canvas.style.cursor = 'default'; return; }
  const mx = state.mouse.x;
  const my = state.mouse.y;
  let pointer = false;

  if (state.gameOver) {
    if (hitTest(mx, my, state.buttons.restart)) pointer = true;
  } else if (state.showRig) {
    for (const b of state.rigBoxes) {
      if (hitTest(mx, my, b)) {
        const def = UPGRADE_DEFS().find((u) => u.id === b.id);
        if (def && !state.upgrades.has(def.id) && state.money >= def.cost) {
          pointer = true;
        }
        break;
      }
    }
  } else if (state.showDayEnd) {
    if (hitTest(mx, my, state.buttons.nextDay)) pointer = true;
    else if (hitTest(mx, my, state.buttons.dayEndRig)) pointer = true;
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
    if (!pointer && hitTest(mx, my, state.buttons.rigTab)) pointer = true;
    if (!pointer && state.scrollBarThumb && hitTest(mx, my, state.scrollBarThumb)) pointer = true;
  } else if (state.hack.phase === 'memorize') {
    if (hitTest(mx, my, state.buttons.skipMemo)) pointer = true;
  } else if (!state.hack.feedback) {
    for (const b of state.optionBoxes) {
      if (hitTest(mx, my, b)) { pointer = true; break; }
    }
    if (!pointer && hitTest(mx, my, state.buttons.skip)) pointer = true;
  }

  canvas.style.cursor = pointer ? 'pointer' : 'default';
}

/** Gestisce click sul canvas. */
export function handleClick(state, mx, my) {
  if (state.gameOver) {
    if (hitTest(mx, my, state.buttons.restart)) resetGame(state);
    if (handleAdminClick(state, mx, my)) return;
    return;
  }
  if (handleAdminClick(state, mx, my)) return;

  // Rig click — buy upgrade or close on empty area
  if (state.showRig) {
    for (const b of state.rigBoxes) {
      if (hitTest(mx, my, b)) { buyUpgrade(state, b.id); return; }
    }
    state.showRig = false;
    return;
  }

  if (state.showDayEnd) {
    if (hitTest(mx, my, state.buttons.nextDay)) { nextDay(state); return; }
    if (hitTest(mx, my, state.buttons.dayEndRig)) { state.showRig = !state.showRig; return; }
    return;
  }

  if (!state.hack) {
    for (const b of state.targetBoxes) {
      if (hitTest(mx, my, b)) { startHack(state, b.index); return; }
    }
    if (hitTest(mx, my, state.buttons.endDay)) { endDayEarly(state); return; }
    if (hitTest(mx, my, state.buttons.rigTab)) { toggleRig(state); return; }
  } else if (state.hack.phase === 'memorize') {
    if (hitTest(mx, my, state.buttons.skipMemo)) { skipMemorize(state); return; }
  } else if (!state.hack.feedback) {
    for (const b of state.optionBoxes) {
      if (hitTest(mx, my, b)) { selectOption(state, b.index); return; }
    }
    if (hitTest(mx, my, state.buttons.skip)) { skipHack(state); return; }
  }
}

/** Gestisce keydown. */
export function handleKeydown(state, e) {
  if (e.key === 'F2') { e.preventDefault(); toggleAdmin(); return; }
  if (state.gameOver) {
    if (e.key === 'Enter' || e.key === ' ') resetGame(state);
    return;
  }

  if (e.key === 'Tab') {
    e.preventDefault();
    if (state.showDayEnd) {
      state.showRig = !state.showRig;
    } else {
      toggleRig(state);
    }
    return;
  }

  if (state.showRig) {
    if (e.key === 'Escape') { state.showRig = false; return; }
    const sn = parseInt(e.key, 10);
    if (sn >= 1 && sn <= 9 && state.rigBuyable && sn <= state.rigBuyable.length) {
      buyUpgrade(state, state.rigBuyable[sn - 1]);
    }
    return;
  }

  if (state.showDayEnd) {
    if (e.key === 'Enter' || e.key === ' ') nextDay(state);
    return;
  }

  if (e.key === ' ' && state.hack && state.hack.phase === 'memorize') {
    e.preventDefault();
    skipMemorize(state);
    return;
  }

  if ((e.key === 's' || e.key === 'S') && state.hack && !state.hack.feedback) {
    skipHack(state);
    return;
  }

  if ((e.key === 'e' || e.key === 'E') && !state.hack) {
    endDayEarly(state);
    return;
  }

  const n = parseInt(e.key, 10);
  if (isNaN(n) || n < 1) return;

  if (!state.hack) {
    if (n >= 1 && n <= state.targets.length) startHack(state, n - 1);
  } else if (!state.hack.feedback) {
    if (n >= 1 && n <= state.hack.round.options.length) selectOption(state, n - 1);
  }
}
