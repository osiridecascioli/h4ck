/**
 * Ticker newsfeed: scrolling news bar at the bottom of the canvas.
 * Supports breaking news (yellow, priority, ⚡ prefix).
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { STATIC_NEWS } from './ticker-news.js';

const TICKER_H = 32;
const TICKER_Y = CANVAS.height - TICKER_H;
const SCROLL_SPEED = 0.06; // px per ms
const SEPARATOR = '  ◆  ';
const BREAKING_PREFIX = '⚡ BREAKING: ';

/** Create initial ticker state. */
export function createTickerState() {
  return {
    queue: [],       // { text, breaking } — dynamic news
    belt: [],        // { text, w, breaking } — items on-screen
    offset: 0,
    lastIdx: -1,
  };
}

/** Pick the next news item (dynamic queue first, then random static). */
function pickNext(ticker) {
  if (ticker.queue.length > 0) return ticker.queue.shift();
  let idx;
  do {
    idx = Math.floor(Math.random() * STATIC_NEWS.length);
  } while (idx === ticker.lastIdx && STATIC_NEWS.length > 1);
  ticker.lastIdx = idx;
  return { text: STATIC_NEWS[idx], breaking: false };
}

/** Ensure the belt has enough items to fill the screen. */
function fillBelt(ticker, ctx) {
  ctx.font = FONT.size(12);
  let totalW = 0;
  for (const item of ticker.belt) totalW += item.w;
  totalW -= ticker.offset;
  while (totalW < CANVAS.width + 400) {
    const item = pickNext(ticker);
    const prefix = item.breaking ? BREAKING_PREFIX : '';
    const full = prefix + item.text + SEPARATOR;
    const w = ctx.measureText(full).width;
    ticker.belt.push({ text: full, w, breaking: item.breaking });
    totalW += w;
  }
}

/** Remove items that have fully scrolled off-screen left. */
function trimBelt(ticker) {
  while (ticker.belt.length > 0 && ticker.offset >= ticker.belt[0].w) {
    ticker.offset -= ticker.belt[0].w;
    ticker.belt.shift();
  }
}

/** Update ticker scroll. */
export function updateTicker(ticker, dt) {
  if (!ticker) return;
  ticker.offset += SCROLL_SPEED * dt;
}

/** Render the ticker bar at the bottom of the canvas. */
export function drawTicker(state, ctx) {
  const ticker = state.ticker;
  if (!ticker) return;

  // Background bar
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, TICKER_Y, CANVAS.width, TICKER_H);
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, TICKER_Y);
  ctx.lineTo(CANVAS.width, TICKER_Y);
  ctx.stroke();

  fillBelt(ticker, ctx);
  trimBelt(ticker);

  // Draw text
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, TICKER_Y, CANVAS.width, TICKER_H);
  ctx.clip();

  ctx.font = FONT.size(12);
  ctx.textAlign = 'left';

  let x = -ticker.offset;
  for (const item of ticker.belt) {
    if (x + item.w > 0 && x < CANVAS.width) {
      ctx.fillStyle = item.breaking ? COLORS.yellow : COLORS.grayLight;
      ctx.fillText(item.text, x, TICKER_Y + 20);
    }
    x += item.w;
  }

  ctx.restore();
}

/**
 * Inject a dynamic news item into the ticker queue.
 * Breaking news goes to front (next to display), normal to back.
 */
export function pushTickerNews(state, newsText, breaking = true) {
  if (!state.ticker) return;
  const item = { text: newsText, breaking };
  if (breaking) {
    state.ticker.queue.unshift(item);
  } else {
    state.ticker.queue.push(item);
  }
}

/** Height of the ticker bar (for layout adjustments). */
export const TICKER_HEIGHT = TICKER_H;
