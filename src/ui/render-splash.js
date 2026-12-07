/**
 * Splash screen — boot sequence con effetto typing.
 * Skippabile con click o qualsiasi tasto.
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { VERSION } from '../version.js';

const W = CANVAS.width;
const H = CANVAS.height;

const LINES = [
  { text: '> BIOS CHECK.......... ', ok: 'OK' },
  { text: '> LOADING MODULES..... ', ok: 'OK' },
  { text: '> DARKNET LINK........ ', ok: 'OK' },
  { text: `> HACK_RIG ${VERSION} READY`, ok: null },
];

const LINE_DELAY = 400;
const DONE_PAUSE = 800;
const BLINK_RATE = 500;

/**
 * Aggiorna lo stato della splash screen.
 * @param {object} splash - state.splash
 * @param {number} dt - delta time ms
 */
export function updateSplash(splash, dt) {
  splash.elapsed += dt;

  // Quante righe visibili in base al tempo trascorso
  const maxLines = LINES.length;
  const newVisible = Math.min(maxLines, Math.floor(splash.elapsed / LINE_DELAY) + 1);
  if (newVisible > splash.visibleLines) {
    splash.visibleLines = newVisible;
  }

  // Dopo tutte le righe + pausa, mostra il prompt
  const allLinesDone = splash.elapsed >= maxLines * LINE_DELAY + DONE_PAUSE;
  splash.showPrompt = allLinesDone;
}

/**
 * Disegna la splash screen.
 * @param {object} splash - state.splash
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawSplash(splash, ctx) {
  // Sfondo nero
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // Scanlines sottili
  ctx.fillStyle = 'rgba(0,255,65,0.02)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const x0 = W / 2 - 220;
  const startY = H / 2 - 80;
  const lineH = 36;

  ctx.textAlign = 'left';

  for (let i = 0; i < splash.visibleLines && i < LINES.length; i++) {
    const line = LINES[i];
    const y = startY + i * lineH;

    // Testo principale — bianco
    ctx.fillStyle = COLORS.text;
    ctx.font = FONT.size(16);
    ctx.fillText(line.text, x0, y);

    // "OK" in verde
    if (line.ok) {
      const tw = ctx.measureText(line.text).width;
      ctx.fillStyle = COLORS.green;
      ctx.font = FONT.bold(16);
      ctx.fillText(line.ok, x0 + tw, y);
    }
  }

  // Prompt lampeggiante
  if (splash.showPrompt) {
    const blink = Math.floor(splash.elapsed / BLINK_RATE) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLORS.textDim;
      ctx.font = FONT.size(14);
      ctx.textAlign = 'center';
      ctx.fillText('[ CLICK TO START ]', W / 2, startY + LINES.length * lineH + 40);
    }
  }
}

/** Crea lo stato iniziale della splash. */
export function createSplashState() {
  return { elapsed: 0, visibleLines: 0, showPrompt: false };
}
