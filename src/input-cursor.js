/** Cursor update: hover detection for pointer cursor. */
import { UPGRADE_DEFS } from './systems/upgrades.js';
import { hitTest } from './ui/render-utils.js';

/** Aggiorna il cursore in base a cosa si sta hovering. */
export function updateCursor(state, canvas) {
  if (!state.mouse) { canvas.style.cursor = 'default'; return; }
  const mx = state.mouse.x;
  const my = state.mouse.y;
  let pointer = false;

  // Lang button — sempre hoverable
  if (state.buttons.langSwitch && hitTest(mx, my, state.buttons.langSwitch)) pointer = true;

  if (state.gameOver || state.finaleComplete) {
    if (state.buttons.restart && hitTest(mx, my, state.buttons.restart)) pointer = true;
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
    for (const b of state.jobBoxes) {
      if (hitTest(mx, my, b)) {
        const t = state.jobs[b.index];
        const st = t.status || 'available';
        if ((st === 'available' || st === 'skipped') && state.actionsLeft > 0) pointer = true;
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
