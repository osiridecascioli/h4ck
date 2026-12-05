/** Colori del gioco — estetica hacker neon */
export const COLORS = {
  bg: '#0a0a0a',
  bgLight: '#1a1a1a',
  bgPanel: '#111111',
  green: '#00ff41',
  greenDim: '#00cc33',
  cyan: '#00e5ff',
  magenta: '#ff0040',
  white: '#e0e0e0',
  gray: '#555555',
  grayDark: '#333333',
  grayLight: '#888888',
  yellow: '#ffdd00',
};

/** Simboli usati nei pattern */
export const SYMBOLS = ['◆', '▲', '●', '■', '★', '◇'];

/** Font monospace */
export const FONT = {
  family: '"Courier New", Courier, monospace',
  size: (px) => `${px}px "Courier New", Courier, monospace`,
  bold: (px) => `bold ${px}px "Courier New", Courier, monospace`,
};

/** Dimensioni canvas di riferimento */
export const CANVAS = {
  width: 900,
  height: 600,
};

/** Layout split */
export const LAYOUT = {
  leftW: 300,
  dividerX: 310,
  rightX: 320,
  rightW: 570,
};

/** Parametri minigame */
export const PATTERN = {
  symbolCount: 4,
  optionCount: 3,
};

/** Detection */
export const DETECTION = {
  maxBase: 5,
  dailyIncrease: 1,
};

/** Parametri giorno */
export const DAY = {
  actionsPerDay: 3,
  targetCount: 4,
};

/** Reward range per tier 1 */
export const REWARD = {
  min: 200,
  max: 500,
};

/** Moltiplicatori combo */
export const COMBO_MULTIPLIERS = [1.0, 1.5, 2.0, 2.5, 3.0];

/** Durate animazioni (ms) */
export const TIMING = {
  feedbackDuration: 300,
  newPatternDelay: 300,
  shakeDecay: 400,
  flashDuration: 400,
  flyDuration: 1000,
};
