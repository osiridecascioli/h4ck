import { SYMBOLS, PATTERN } from '../utils/constants.js';

/**
 * Genera un pattern casuale di simboli.
 * @param {number} length - Numero di simboli nel pattern
 * @returns {string[]}
 */
function generatePattern(length) {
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
function generateWrongPattern(correct) {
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
export function generateRound() {
  const key = generatePattern(PATTERN.symbolCount);
  const correctIndex = Math.floor(Math.random() * PATTERN.optionCount);

  const options = [];
  for (let i = 0; i < PATTERN.optionCount; i++) {
    if (i === correctIndex) {
      options.push([...key]);
    } else {
      options.push(generateWrongPattern(key));
    }
  }

  return { key, options, correctIndex };
}
