/**
 * Game config loader — reads game-config-v2.json.
 * Browser: fetch (path relative to index.html root).
 * Node.js (tests): readFileSync via import.meta.url.
 */
let data;
if (typeof window !== 'undefined') {
  const resp = await fetch('./src/config/game-config-v2.json');
  data = await resp.json();
} else {
  const { readFileSync } = await import('fs');
  const url = new URL('../../config/game-config-v2.json', import.meta.url);
  data = JSON.parse(readFileSync(url, 'utf-8'));
}

/** @type {object} Full game config (phase12 + phase3). */
export default data;
