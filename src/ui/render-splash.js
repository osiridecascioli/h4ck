/**
 * Splash screen — boot sequence con effetto typing + progress bar.
 * Skippabile con click o qualsiasi tasto (non modifier).
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { VERSION } from '../version.js';

const W = CANVAS.width;
const H = CANVAS.height;

const LINES = [
  { text: '> BIOS CHECK.......... ', ok: 'OK' },
  { text: '> LOADING MODULES..... ', ok: 'OK' },
  { text: '> DARKNET LINK........ ', ok: 'OK' },
];
const READY_LINE = `> HACK_RIG ${VERSION} `;
const READY_WORD = 'READY';

const LINE_DELAY = 400;    // ms between lines
const BAR_START = LINES.length * LINE_DELAY;        // when bar starts filling
const BAR_DURATION = 1200;                           // ms to fill bar
const DONE_PAUSE = 400;                              // pause after bar before prompt
const BLINK_RATE = 500;
const BAR_CHARS = 30;

/** Aggiorna lo stato della splash screen. */
export function updateSplash(splash, dt) {
  splash.elapsed += dt;

  // Righe di testo
  const newVisible = Math.min(LINES.length, Math.floor(splash.elapsed / LINE_DELAY) + 1);
  if (newVisible > splash.visibleLines) splash.visibleLines = newVisible;

  // Progress bar (after all text lines)
  if (splash.elapsed >= BAR_START) {
    splash.progress = Math.min(1, (splash.elapsed - BAR_START) / BAR_DURATION);
  }

  // Show READY + prompt after bar completes + pause
  const readyTime = BAR_START + BAR_DURATION;
  splash.showReady = splash.elapsed >= readyTime;
  splash.showPrompt = splash.elapsed >= readyTime + DONE_PAUSE;
}

/** Disegna la splash screen. */
export function drawSplash(splash, ctx) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // Scanlines
  ctx.fillStyle = 'rgba(0,255,65,0.02)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const x0 = W / 2 - 220;
  const startY = H / 2 - 100;
  const lineH = 36;

  ctx.textAlign = 'left';

  // Boot lines
  for (let i = 0; i < splash.visibleLines && i < LINES.length; i++) {
    const line = LINES[i];
    const y = startY + i * lineH;
    ctx.fillStyle = COLORS.text;
    ctx.font = FONT.size(16);
    ctx.fillText(line.text, x0, y);
    if (line.ok) {
      const tw = ctx.measureText(line.text).width;
      ctx.fillStyle = COLORS.green;
      ctx.font = FONT.bold(16);
      ctx.fillText(line.ok, x0 + tw, y);
    }
  }

  // Progress bar
  const barY = startY + LINES.length * lineH;
  if (splash.progress > 0) {
    drawProgressBar(ctx, x0, barY, splash.progress);
  }

  // READY line (after bar)
  if (splash.showReady) {
    const readyY = barY + lineH;
    ctx.fillStyle = COLORS.text;
    ctx.font = FONT.size(16);
    ctx.fillText(READY_LINE, x0, readyY);
    const tw = ctx.measureText(READY_LINE).width;
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.bold(16);
    ctx.fillText(READY_WORD, x0 + tw, readyY);
  }

  // Blinking prompt
  if (splash.showPrompt) {
    const promptY = barY + lineH * 2 + 20;
    const blink = Math.floor(splash.elapsed / BLINK_RATE) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLORS.textDim;
      ctx.font = FONT.size(14);
      ctx.textAlign = 'center';
      ctx.fillText('[ PRESS ANY KEY OR CLICK ]', W / 2, promptY);
    }
  }
}

/** Disegna la barra di caricamento ASCII. */
function drawProgressBar(ctx, x0, y, pct) {
  const filled = Math.floor(pct * BAR_CHARS);
  const bar = '█'.repeat(filled) + '░'.repeat(BAR_CHARS - filled);
  const percent = `${Math.floor(pct * 100)}%`;
  ctx.fillStyle = pct >= 1 ? COLORS.green : COLORS.text;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'left';
  ctx.fillText(`[${bar}] ${percent}`, x0, y);
}

/** Crea lo stato iniziale della splash. */
export function createSplashState() {
  return { elapsed: 0, visibleLines: 0, progress: 0, showReady: false, showPrompt: false };
}
