import { SYMBOLS, PATTERN } from '../utils/constants.js';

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
 * Genera un round completo: pattern chiave + opzioni (una corretta, le altre sbagliate).
 * @returns {{ key: string[], options: string[][], correctIndex: number }}
 */
/**
 * Controlla se due pattern sono identici.
 */
export function patternsEqual(a, b) {
  return a.length === b.length && a.every((s, i) => s === b[i]);
}

export function generateRound() {
  const key = generatePattern(PATTERN.symbolCount);
  const correctIndex = Math.floor(Math.random() * PATTERN.optionCount);

  const options = [];
  for (let i = 0; i < PATTERN.optionCount; i++) {
    if (i === correctIndex) {
      options.push([...key]);
    } else {
      // Genera opzione sbagliata unica (diversa dal key e dalle altre)
      let wrong;
      let attempts = 0;
      do {
        wrong = generateWrongPattern(key);
        attempts++;
      } while (
        attempts < 20 &&
        options.some((o) => patternsEqual(o, wrong))
      );
      options.push(wrong);
    }
  }

  return { key, options, correctIndex };
}
