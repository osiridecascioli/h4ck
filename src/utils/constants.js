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
  text: '#e0e0e0',         // Testo primario (bianco caldo)
  textDim: '#aaaaaa',      // Testo secondario
  gray: '#777777',         // Decorativo/disabilitato (contrasto 5:1)
  grayDark: '#333333',
  grayLight: '#999999',    // Testo terziario (contrasto 6.3:1)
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

/** Dimensioni canvas logiche di riferimento (16:9) */
export const CANVAS = {
  width: 1280,
  height: 720,
};

/** Layout split */
export const LAYOUT = {
  leftW: 420,
  dividerX: 432,
  rightX: 444,
  rightW: 836,
};

/** Icone per variante job (Unicode monospace-safe) */
export const JOB_ICONS = {
  mail: '✉',
  web: '◈',
  dns: '⚡',
};

/** Durate animazioni (ms) */
export const TIMING = {
  feedbackDuration: 300,
  newPatternDelay: 300,
  shakeDecay: 400,
  flashDuration: 400,
  flyDuration: 1000,
};
