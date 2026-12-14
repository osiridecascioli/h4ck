/**
 * DOM log renderers: exploit_runner + activity_log trickle feed.
 * Separated from dom-render.js to keep files under 150 lines.
 */

import { getDomRefs } from './dom-render.js';

/** Track rendered line counts to avoid full re-renders. */
let prevExploitCount = -1;
let prevExploitFirst = '';   // first line text — changes on every trim
let prevEarningsCount = -1;

const MAX_VISIBLE_EXPLOIT = 28;
const MAX_VISIBLE_EARNINGS = 28;

/**
 * Sync the exploit_runner log to DOM.
 * Only appends new lines / trims old ones.
 * @param {object} state
 */
export function renderExploitLog(state) {
  const el = getDomRefs();
  if (!el) return;
  const container = el.exploitLog;
  const lines = state.exploitLog;

  const firstLine = lines.length > 0 ? lines[0].text : '';
  if (lines.length !== prevExploitCount || firstLine !== prevExploitFirst) {
    // If we're way behind or first line changed (log trimmed), rebuild entirely
    if (
      Math.abs(lines.length - prevExploitCount) > 5 ||
      prevExploitCount < 0 ||
      firstLine !== prevExploitFirst
    ) {
      rebuildExploit(container, lines, MAX_VISIBLE_EXPLOIT);
    } else {
      // Append new lines
      const newCount = lines.length - prevExploitCount;
      for (let i = Math.max(0, lines.length - newCount); i < lines.length; i++) {
        appendLogLine(container, lines[i].text, lines[i].error);
      }
      while (container.children.length > MAX_VISIBLE_EXPLOIT) {
        container.removeChild(container.firstChild);
      }
    }
    prevExploitCount = lines.length;
    prevExploitFirst = firstLine;
  }

  // Always scroll to bottom (trickle feed — user never manually scrolls this log)
  container.scrollTop = container.scrollHeight;
}

/**
 * Sync the activity_log (earnings) to DOM.
 * @param {object} state
 */
export function renderEarningsLog(state) {
  const el = getDomRefs();
  if (!el) return;
  const container = el.earningsLog;
  const lines = state.earningsLog;

  if (lines.length === prevEarningsCount) return;

  // Check if user is at bottom before adding content
  const atBottom = isNearBottom(container);

  if (Math.abs(lines.length - prevEarningsCount) > 5 || prevEarningsCount < 0) {
    rebuildLog(container, lines, MAX_VISIBLE_EARNINGS);
  } else {
    const newCount = lines.length - prevEarningsCount;
    for (let i = Math.max(0, lines.length - newCount); i < lines.length; i++) {
      appendEarningsLine(container, lines[i]);
    }
    while (container.children.length > MAX_VISIBLE_EARNINGS) {
      container.removeChild(container.firstChild);
    }
  }

  prevEarningsCount = lines.length;
  // Auto-scroll only if user was already at bottom (or first render)
  if (atBottom) container.scrollTop = container.scrollHeight;
}

/** Reset tracked counts (call on day start). */
export function resetLogCounts() {
  prevExploitCount = -1;
  prevExploitFirst = '';
  prevEarningsCount = -1;
}

/** Check if container is scrolled near bottom (within 20px). */
function isNearBottom(el) {
  return el.scrollHeight - el.scrollTop - el.clientHeight < 20;
}

/** Rebuild a log container from scratch (earnings — supports summary flag). */
function rebuildLog(container, lines, max) {
  container.innerHTML = '';
  const visible = lines.slice(-max);
  for (const entry of visible) {
    appendEarningsLine(container, entry);
  }
}

/** Rebuild exploit log (preserves error flag). */
function rebuildExploit(container, lines, max) {
  container.innerHTML = '';
  const visible = lines.slice(-max);
  for (const entry of visible) {
    appendLogLine(container, entry.text, entry.error);
  }
}

/** Append a single log line div (exploit log — supports error flag). */
function appendLogLine(container, text, isError) {
  const div = document.createElement('div');
  div.className = isError ? 'log-line error' : 'log-line';
  div.textContent = text;
  container.appendChild(div);
}

/** Append an earnings log line. Summary lines use text; hack lines use verb+reward. */
function appendEarningsLine(container, entry) {
  const div = document.createElement('div');
  if (entry.summary) {
    div.className = 'log-line summary';
    div.textContent = entry.text;
  } else if (entry.purchase) {
    div.className = 'log-line purchase';
    div.textContent = entry.text;
  } else {
    div.className = entry.bot
      ? 'log-line earnings-line bot'
      : 'log-line earnings-line';
    if (entry.icon) {
      const ico = document.createElement('span');
      ico.className = 'earn-icon';
      ico.textContent = entry.icon;
      div.appendChild(ico);
    }
    const verb = document.createElement('span');
    verb.className = 'earn-verb';
    verb.textContent = entry.verb;
    const reward = document.createElement('span');
    reward.className = 'earn-reward';
    reward.textContent = `$${entry.reward}`;
    div.appendChild(verb);
    div.appendChild(reward);
  }
  container.appendChild(div);
}
