/**
 * Day-specific config lookups (actions, jobs per day).
 * Separated to avoid circular deps between game.js and day.js.
 */
import { getConfig } from '../config/config.js';

/** Azioni per il giorno dato (lookup per giorno, fallback a default). */
export function getActionsForDay(day) {
  const apd = getConfig().days.actionsPerDay;
  return apd[String(day)] ?? apd.default;
}

/** Job pool size per il giorno dato (lookup per giorno, fallback a default). */
export function getJobsForDay(day) {
  const jpd = getConfig().days.jobsPerDay;
  return jpd[String(day)] ?? jpd.default;
}

/** Cap opzioni per tutorial (null = nessun cap). */
export function getOptionsCap(day) {
  const opd = getConfig().days.optionsPerDay;
  return opd[String(day)] ?? opd.default;
}
