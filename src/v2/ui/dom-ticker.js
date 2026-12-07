/**
 * DOM-based ticker for v2.
 * Scrolling news bar using CSS transform for smooth animation.
 * Reuses the same state shape and news pool as the canvas ticker.
 */
import { STATIC_NEWS } from '../../ui/ticker-news.js';

const SCROLL_SPEED = 0.06;  // px/ms (matches canvas version)
const SEPARATOR = '  ◆  ';
const BREAKING_PREFIX = '⚡ BREAKING: ';

let contentEl = null;
let spans = [];

/** Init ticker DOM ref. */
export function initTickerDom() {
  contentEl = document.getElementById('ticker-content');
}

/** Pick next news item from queue or static pool. */
function pickNext(ticker) {
  if (ticker.queue.length > 0) return ticker.queue.shift();
  let idx;
  do {
    idx = Math.floor(Math.random() * STATIC_NEWS.length);
  } while (idx === ticker.lastIdx && STATIC_NEWS.length > 1);
  ticker.lastIdx = idx;
  return { text: STATIC_NEWS[idx], breaking: false };
}

/**
 * Ensure we have enough text spans in the DOM to fill the viewport.
 * @param {object} ticker
 */
function fillSpans(ticker) {
  if (!contentEl) return;
  // Measure total width of content
  const contentW = contentEl.offsetWidth;
  const viewW = contentEl.parentElement.offsetWidth;

  // Need enough to fill viewport + buffer
  while (contentW - ticker.offset < viewW + 600) {
    const item = pickNext(ticker);
    const prefix = item.breaking ? BREAKING_PREFIX : '';
    const full = prefix + item.text + SEPARATOR;

    const span = document.createElement('span');
    span.textContent = full;
    if (item.breaking) span.className = 'breaking';
    contentEl.appendChild(span);
    spans.push(span);

    // Re-check width
    if (contentEl.offsetWidth - ticker.offset >= viewW + 600) break;
  }
}

/** Remove spans that have scrolled off-screen. */
function trimSpans(ticker) {
  while (spans.length > 0) {
    const first = spans[0];
    const w = first.offsetWidth;
    if (ticker.offset >= w) {
      ticker.offset -= w;
      contentEl.removeChild(first);
      spans.shift();
    } else {
      break;
    }
  }
}

/**
 * Update ticker scroll position.
 * @param {object} ticker
 * @param {number} dt
 */
export function updateTickerDom(ticker, dt) {
  if (!ticker || !contentEl) return;
  ticker.offset += SCROLL_SPEED * dt;
  fillSpans(ticker);
  trimSpans(ticker);
  contentEl.style.transform = `translateX(${-ticker.offset}px)`;
}

/** Reset ticker DOM (for new game). */
export function resetTickerDom() {
  if (!contentEl) return;
  contentEl.innerHTML = '';
  spans = [];
}
