/**
 * Phase 3 activity feed — scrolling log of machine actions.
 * Small window showing what each machine is doing in real time.
 */

const MAX_VISIBLE = 10;

let bodyEl = null;
let prevTick = -1;

/** Cache DOM ref for the feed window body. */
export function initFeedDom() {
  bodyEl = document.getElementById('feed-body');
}

/**
 * Render the feed log. Only updates when new lines arrive.
 * @param {object} state
 */
export function renderFeed(state) {
  if (!bodyEl || state.phase !== 'phase3') return;
  const p3 = state.phase3;
  if (p3.feedTick === prevTick) return;
  prevTick = p3.feedTick;
  const feed = p3.feed;

  const visible = feed.slice(-MAX_VISIBLE);
  bodyEl.innerHTML = visible
    .map((line, i) => {
      const opacity = 0.4 + 0.6 * ((i + 1) / visible.length);
      return `<div class="feed-line" style="opacity:${opacity.toFixed(2)}">${line}</div>`;
    })
    .join('');

  bodyEl.scrollTop = bodyEl.scrollHeight;
}
