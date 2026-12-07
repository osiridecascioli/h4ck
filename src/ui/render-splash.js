/**
 * Splash screen — boot sequence with synced progress bar.
 * 5 steps, each step = one text line + bar filling one slot (20%).
 * Skippable with click or any non-modifier key.
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { VERSION } from '../version.js';
import { playBoot } from '../audio.js';

const W = CANVAS.width;
const H = CANVAS.height;

const LINES = [
  { text: '> BIOS CHECK.......... ', tag: 'OK', tagColor: 'green' },
  { text: '> LOADING MODULES..... ', tag: 'OK', tagColor: 'green' },
  { text: '> DARKNET LINK........ ', tag: 'OK', tagColor: 'green' },
  { text: '> PROXY CHAIN......... ', tag: 'OK', tagColor: 'green' },
  { text: `> HACK_RIG ${VERSION} `,  tag: 'READY', tagColor: 'green' },
];

const STEP_MS = 350;              // ms per step (snappy)
const TOTAL_MS = LINES.length * STEP_MS;  // 1750ms total boot
const DONE_PAUSE = 350;           // pause after 100% before prompt
const BLINK_RATE = 500;
const BAR_CHARS = 30;

/** Aggiorna lo stato della splash screen. */
export function updateSplash(splash, dt) {
  splash.elapsed += dt;
  splash.progress = Math.min(1, splash.elapsed / TOTAL_MS);
  const newVisible = Math.min(LINES.length, Math.floor(splash.elapsed / STEP_MS) + 1);
  if (newVisible > splash.visibleLines) playBoot(newVisible - 1);
  splash.visibleLines = newVisible;
  splash.showPrompt = splash.elapsed >= TOTAL_MS + DONE_PAUSE;
}

/** Disegna la splash screen. */
export function drawSplash(splash, ctx) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // Scanlines
  ctx.fillStyle = 'rgba(0,255,65,0.02)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const x0 = W / 2 - 220;
  const startY = H / 2 - 120;
  const lineH = 30;

  ctx.textAlign = 'left';

  // Boot lines (synced with bar)
  for (let i = 0; i < splash.visibleLines && i < LINES.length; i++) {
    const line = LINES[i];
    const y = startY + i * lineH;
    ctx.fillStyle = COLORS.text;
    ctx.font = FONT.size(15);
    ctx.fillText(line.text, x0, y);
    // Tag appears only when this step is complete (next step started)
    const stepDone = splash.elapsed >= (i + 1) * STEP_MS;
    if (line.tag && stepDone) {
      const tw = ctx.measureText(line.text).width;
      ctx.fillStyle = COLORS[line.tagColor] || COLORS.text;
      ctx.font = FONT.bold(15);
      ctx.fillText(line.tag, x0 + tw, y);
    }
  }

  // Progress bar (always visible once started)
  const barY = startY + LINES.length * lineH + 10;
  drawProgressBar(ctx, x0, barY, splash.progress);

  // Blinking prompt
  if (splash.showPrompt) {
    const promptY = barY + 40;
    const blink = Math.floor(splash.elapsed / BLINK_RATE) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLORS.textDim;
      ctx.font = FONT.size(14);
      ctx.textAlign = 'center';
      ctx.fillText('[ PRESS ANY KEY OR CLICK ]', W / 2, promptY);
    }
  }
}

/** Disegna la barra di caricamento ASCII (bianca, % verde al 100%). */
function drawProgressBar(ctx, x0, y, pct) {
  const filled = Math.floor(pct * BAR_CHARS);
  const bar = '█'.repeat(filled) + '░'.repeat(BAR_CHARS - filled);
  const percent = `${Math.floor(pct * 100)}%`;
  // Bar always white
  ctx.fillStyle = COLORS.text;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'left';
  ctx.fillText(`[${bar}]`, x0, y);
  // Percentage: green at 100%, white otherwise
  const bracketW = ctx.measureText(`[${bar}] `).width;
  ctx.fillStyle = pct >= 1 ? COLORS.green : COLORS.text;
  ctx.fillText(percent, x0 + bracketW, y);
}

/** Crea lo stato iniziale della splash. */
export function createSplashState() {
  return { elapsed: 0, visibleLines: 0, progress: 0, showPrompt: false };
}
