/**
 * Config loader — single source of truth per le costanti di gameplay.
 * Browser: fetch JSON. Node (test): readFileSync fallback.
 */
let CONFIG = null;

/** Carica game-config.json. Deve essere chiamato prima di tutto. */
export async function loadConfig() {
  if (typeof window !== 'undefined') {
    const res = await fetch(new URL('./game-config.json', import.meta.url));
    if (!res.ok) throw new Error(`config fetch failed: ${res.status}`);
    CONFIG = await res.json();
  } else {
    const { readFileSync } = await import('node:fs');
    const { fileURLToPath } = await import('node:url');
    const p = fileURLToPath(new URL('./game-config.json', import.meta.url));
    CONFIG = JSON.parse(readFileSync(p, 'utf-8'));
  }
  return CONFIG;
}

/** Ritorna il config caricato. Lancia se non ancora caricato. */
export function getConfig() {
  if (!CONFIG) throw new Error('Config not loaded — call loadConfig() first');
  return CONFIG;
}
