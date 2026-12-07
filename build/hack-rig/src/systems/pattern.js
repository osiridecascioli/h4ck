import { SYMBOLS } from '../utils/constants.js';
import { getConfig } from '../config/config.js';

/**
 * Genera un pattern casuale di simboli.
 * @param {number} length - Numero di simboli nel pattern
 * @returns {string[]}
 */
export function generatePattern(length) {
  const pattern = [];
  for (let i = 0; i < length; i++) {
    pattern.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
  }
  return pattern;
}

/**
 * Genera un pattern sbagliato cambiando esattamente 1 simbolo.
 * @param {string[]} correct - Il pattern corretto
 * @returns {string[]}
 */
export function generateWrongPattern(correct) {
  const wrong = [...correct];
  const idx = Math.floor(Math.random() * wrong.length);
  const available = SYMBOLS.filter((s) => s !== wrong[idx]);
  wrong[idx] = available[Math.floor(Math.random() * available.length)];
  return wrong;
}

/**
 * Genera un pattern sbagliato cambiando 2-3 simboli (opzioni più distinte).
 * @param {string[]} correct - Il pattern corretto
 * @returns {string[]}
 */
export function generateDistinctWrongPattern(correct) {
  const wrong = [...correct];
  const changes = Math.min(2 + Math.floor(Math.random() * 2), wrong.length); // 2 o 3
  const indices = [];
  while (indices.length < changes) {
    const idx = Math.floor(Math.random() * wrong.length);
    if (!indices.includes(idx)) indices.push(idx);
  }
  for (const idx of indices) {
    const available = SYMBOLS.filter((s) => s !== wrong[idx]);
    wrong[idx] = available[Math.floor(Math.random() * available.length)];
  }
  return wrong;
}

/**
 * Genera un pattern sbagliato scambiando posizioni di simboli (swap).
 * Per web: le opzioni sembrano uguali ma con ordine diverso.
 * @param {string[]} correct - Il pattern corretto
 * @returns {string[]}
 */
export function generateSwapWrongPattern(correct) {
  const wrong = [...correct];
  // Trova due indici con simboli diversi e scambiali
  let attempts = 0;
  while (attempts < 50) {
    const i = Math.floor(Math.random() * wrong.length);
    const j = Math.floor(Math.random() * wrong.length);
    if (i !== j && wrong[i] !== wrong[j]) {
      [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
      return wrong;
    }
    attempts++;
  }
  // Fallback: cambia 1 simbolo se impossibile swappare (tutti uguali)
  return generateWrongPattern(correct);
}

/**
 * Controlla se due pattern sono identici.
 */
export function patternsEqual(a, b) {
  return a.length === b.length && a.every((s, i) => s === b[i]);
}

/**
 * Genera un round completo.
 * @param {object} [opts] - Opzioni della variante
 * @param {number} [opts.symbolCount] - Numero simboli nel pattern
 * @param {number} [opts.optionCount] - Numero opzioni
 * @param {boolean} [opts.similarOptions] - true = 1 simbolo diverso, false = 2-3 diversi
 * @param {boolean} [opts.swap] - true = opzioni sbagliate via swap di posizione
 * @returns {{ key: string[], options: string[][], correctIndex: number }}
 */
export function generateRound(opts) {
  const defaults = getConfig().pattern;
  const symbolCount = (opts && opts.symbolCount) || defaults.defaultSymbols || 4;
  const optionCount = (opts && opts.optionCount) || defaults.defaultOptions || 3;
  const useSwap = opts && opts.swap;
  const similar = opts ? opts.similarOptions !== false : true;

  const key = generatePattern(symbolCount);
  const correctIndex = Math.floor(Math.random() * optionCount);
  const wrongFn = useSwap ? generateSwapWrongPattern
    : similar ? generateWrongPattern : generateDistinctWrongPattern;

  const options = [];
  for (let i = 0; i < optionCount; i++) {
    if (i === correctIndex) {
      options.push([...key]);
    } else {
      let wrong;
      let attempts = 0;
      do {
        wrong = wrongFn(key);
        attempts++;
      } while (
        attempts < 20 &&
        (patternsEqual(wrong, key) || options.some((o) => patternsEqual(o, wrong)))
      );
      options.push(wrong);
    }
  }

  return { key, options, correctIndex };
}
