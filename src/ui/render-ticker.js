/**
 * Ticker newsfeed: scrolling news bar at the bottom of the canvas.
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { STATIC_NEWS } from './ticker-news.js';

const TICKER_H = 32;
const TICKER_Y = CANVAS.height - TICKER_H;
const SCROLL_SPEED = 0.06; // px per ms
const SEPARATOR = '  ◆  ';

/** Create initial ticker state. */
export function createTickerState() {
  return {
    queue: [],       // dynamic news injected here
    belt: [],        // items currently on-screen / approaching
    offset: 0,       // total pixels scrolled
    lastIdx: -1,     // last static index used (avoid repeat)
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
  return STATIC_NEWS[idx];
}

/** Ensure the belt has enough items to fill the screen. */
function fillBelt(ticker, ctx) {
  ctx.font = FONT.size(12);
  let totalW = 0;
  for (const item of ticker.belt) totalW += item.w;
  totalW -= ticker.offset;
  while (totalW < CANVAS.width + 400) {
    const text = pickNext(ticker);
    const full = text + SEPARATOR;
    const w = ctx.measureText(full).width;
    ticker.belt.push({ text: full, w });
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

  // Fill belt with enough items
  fillBelt(ticker, ctx);
  trimBelt(ticker);

  // Draw text
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, TICKER_Y, CANVAS.width, TICKER_H);
  ctx.clip();

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(12);
  ctx.textAlign = 'left';

  let x = -ticker.offset;
  for (const item of ticker.belt) {
    if (x + item.w > 0 && x < CANVAS.width) {
      ctx.fillText(item.text, x, TICKER_Y + 20);
    }
    x += item.w;
  }

  ctx.restore();
}

/** Inject a dynamic news item into the ticker queue. */
export function pushTickerNews(state, newsText) {
  if (!state.ticker) return;
  state.ticker.queue.push(newsText);
}

/** Height of the ticker bar (for layout adjustments). */
export const TICKER_HEIGHT = TICKER_H;
