/**
 * Entry point for v2 (incremental rhythm-hack).
 * Loaded when ?v=2 is in the URL.
 * Reuses: canvas setup, splash, ticker, audio from v1.
 */
import { CANVAS } from './utils/constants.js';
import { createStateV2 } from './v2/state.js';
import { updateV2, renderV2 } from './v2/game.js';
import { handleKeydownV2, handleClickV2 } from './v2/input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

// Hide loader
const loader = document.getElementById('loader');
if (loader) loader.style.display = 'none';

/** Scale canvas CSS to fill window at 16:9. */
function resizeCanvas() {
  const scale = Math.min(
    window.innerWidth / CANVAS.width,
    window.innerHeight / CANVAS.height,
  );
  canvas.style.width = `${Math.floor(CANVAS.width * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS.height * scale)}px`;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const state = createStateV2();

/** Convert DOM mouse coords to canvas coords. */
function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (CANVAS.width / rect.width),
    y: (e.clientY - rect.top) * (CANVAS.height / rect.height),
  };
}

// --- Events ---
canvas.addEventListener('click', (e) => {
  const { x, y } = getCanvasCoords(e);
  handleClickV2(state, x, y);
});

window.addEventListener('keydown', (e) => handleKeydownV2(state, e));

canvas.addEventListener('mousemove', (e) => {
  state.mouse = getCanvasCoords(e);
});

// --- Game Loop (resilient) ---
let lastTime = performance.now();
function gameLoop(ts) {
  requestAnimationFrame(gameLoop);
  const dt = Math.min(ts - lastTime, 200);
  lastTime = ts;
  try {
    updateV2(state, dt);
    renderV2(state, ctx);
  } catch (err) {
    console.error('Frame error:', err);
  }
}
requestAnimationFrame(gameLoop);
