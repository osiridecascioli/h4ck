/**
 * Format milliseconds into a human-readable duration.
 * @param {number} ms
 * @returns {string} e.g. "42s", "6m 32s", "1h 12m"
 */
export function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins < 60) return `${mins}m ${secs}s`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours}h ${remMins}m`;
}
