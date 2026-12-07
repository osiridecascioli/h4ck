/**
 * i18n loader — stringhe UI localizzate.
 * Browser: fetch JSON. Node (test): readFileSync fallback.
 */
let STRINGS = null;
let currentLang = 'en';

/** Ritorna la lingua corrente. */
export function getCurrentLang() { return currentLang; }

/** Carica il file di traduzione per la lingua indicata. */
export async function loadI18n(lang = 'en') {
  currentLang = lang;
  if (typeof window !== 'undefined') {
    const res = await fetch(new URL(`./${lang}.json`, import.meta.url));
    if (!res.ok) throw new Error(`i18n fetch failed (${lang}): ${res.status}`);
    STRINGS = await res.json();
  } else {
    const { readFileSync } = await import('node:fs');
    const { fileURLToPath } = await import('node:url');
    const p = fileURLToPath(new URL(`./${lang}.json`, import.meta.url));
    STRINGS = JSON.parse(readFileSync(p, 'utf-8'));
  }
  return STRINGS;
}

/** Cambia lingua a runtime senza ricaricare la pagina. */
export async function switchLanguage(lang) {
  await loadI18n(lang);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('hack-rig-lang', lang);
  }
}

/**
 * Ritorna la stringa tradotta per la chiave (dot notation).
 * Supporta placeholder: t("dayEnd.title", { day: 3 }) → "— FINE GIORNO 3 —"
 * Chiavi mancanti → "[key]" visibile a schermo.
 */
export function t(key, params) {
  let s = key.split('.').reduce((o, k) => o?.[k], STRINGS) ?? `[${key}]`;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      s = s.replace(`{${k}}`, v);
    }
  }
  return s;
}
