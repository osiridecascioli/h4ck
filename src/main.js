/**
 * Entry point: canvas setup, event wiring, game loop.
 * Config and i18n are loaded before anything else.
 * Game loop is resilient — a single-frame error doesn't kill it.
 */
import { loadConfig } from './config/config.js';
import { loadI18n } from './config/i18n/i18n.js';
import { createState, update } from './game.js';
import { render } from './ui/render.js';
import { CANVAS, LAYOUT } from './utils/constants.js';
import { hitTest } from './ui/render-utils.js';
import { updateCursor, handleClick, handleKeydown } from './input.js';

// Carica config e i18n — retry once on failure
async function loadWithRetry(fn, label) {
  try { return await fn(); } catch {
    console.warn(`${label} first load failed, retrying...`);
    return await fn();
  }
}

await loadWithRetry(loadConfig, 'config');
const lang = localStorage.getItem('hack-rig-lang')
  || new URLSearchParams(location.search).get('lang')
  || 'en';
await loadWithRetry(() => loadI18n(lang), 'i18n');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

// Hide CSS loading indicator once canvas is ready
const loader = document.getElementById('loader');
if (loader) loader.style.display = 'none';

/** Scala il canvas CSS per riempire la finestra mantenendo 16:9. */
function resizeCanvas() {
  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const scale = Math.min(winW / CANVAS.width, winH / CANVAS.height);
  canvas.style.width = `${Math.floor(CANVAS.width * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS.height * scale)}px`;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const state = createState();

/** Converte coordinate mouse da DOM a canvas. */
function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (CANVAS.width / rect.width),
    y: (e.clientY - rect.top) * (CANVAS.height / rect.height),
  };
}

// --- Mouse move (hover + cursor) ---
canvas.addEventListener('mousemove', (e) => {
  state.mouse = getCanvasCoords(e);
  updateCursor(state, canvas);
});
canvas.addEventListener('mouseleave', () => {
  state.mouse = null;
  canvas.style.cursor = 'default';
});

// --- Mouse wheel (job list scroll) ---
canvas.addEventListener('wheel', (e) => {
  if (state.showRig || state.showDayEnd || state.gameOver) return;
  if (!state.mouse || state.mouse.x > LAYOUT.leftW - 20) return;
  e.preventDefault();
  state.jobScroll += e.deltaY > 0 ? 40 : -40;
  state.jobScroll = Math.max(0, state.jobScroll);
}, { passive: false });

// --- Scrollbar drag ---
let scrollDrag = null;

canvas.addEventListener('mousedown', (e) => {
  if (state.showRig || state.showDayEnd || state.gameOver) return;
  const sb = state.scrollBarThumb;
  if (!sb) return;
  const { x, y } = getCanvasCoords(e);
  if (hitTest(x, y, sb)) {
    scrollDrag = { startY: y, startScroll: state.jobScroll };
    e.preventDefault();
  }
});

window.addEventListener('mousemove', (e) => {
  if (!scrollDrag) return;
  const { y } = getCanvasCoords(e);
  const sb = state.scrollBarTrack;
  if (!sb) return;
  const dy = y - scrollDrag.startY;
  const trackRange = sb.trackH - sb.thumbH;
  if (trackRange <= 0) return;
  state.jobScroll = Math.max(0, Math.min(sb.maxScroll,
    scrollDrag.startScroll + (dy / trackRange) * sb.maxScroll));
});

window.addEventListener('mouseup', () => { scrollDrag = null; });

// --- Click ---
canvas.addEventListener('click', (e) => {
  const { x, y } = getCanvasCoords(e);
  handleClick(state, x, y);
});

// --- Keyboard ---
window.addEventListener('keydown', (e) => handleKeydown(state, e));

// --- Game Loop (resilient — catches per-frame errors) ---
let lastTime = performance.now();
function gameLoop(ts) {
  requestAnimationFrame(gameLoop);
  const dt = Math.min(ts - lastTime, 200); // cap dt to avoid huge jumps
  lastTime = ts;
  try {
    update(state, dt);
    render(state, ctx);
  } catch (err) {
    console.error('Frame error:', err);
  }
}
requestAnimationFrame(gameLoop);
