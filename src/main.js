import { createState, startHack, selectOption, dismissResult, nextDay, update, render } from './game.js';
import { CANVAS } from './utils/constants.js';
import { hitTest } from './ui/render-utils.js';

/** @type {HTMLCanvasElement} */
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const state = createState();

// --- Input ---

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS.width / rect.width;
  const scaleY = CANVAS.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  if (state.phase === 'day') {
    // Click su target
    for (const box of state.targetBoxes) {
      if (hitTest(mx, my, box)) {
        startHack(state, box.index);
        return;
      }
    }
    // Click su end day
    if (hitTest(mx, my, state.buttons.endDay)) {
      state.phase = 'day_end';
      return;
    }
  }

  if (state.phase === 'hacking') {
    for (const box of state.optionBoxes) {
      if (hitTest(mx, my, box)) {
        selectOption(state, box.index, performance.now());
        return;
      }
    }
  }

  if (state.phase === 'result') {
    if (hitTest(mx, my, state.buttons.dismiss)) {
      dismissResult(state);
      return;
    }
  }

  if (state.phase === 'day_end') {
    if (hitTest(mx, my, state.buttons.nextDay)) {
      nextDay(state);
      return;
    }
  }
});

// --- Game Loop ---

let lastTime = performance.now();

function gameLoop(timestamp) {
  const dt = timestamp - lastTime;
  lastTime = timestamp;

  update(state, dt);
  render(state, ctx);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
