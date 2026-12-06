# Prompt: Aggiungi i18n (internazionalizzazione)

## Obiettivo

Tutte le stringhe UI visibili al giocatore vengono da file JSON di traduzione. Il gioco parte in italiano, supporta inglese via query param (`?lang=en`).

## Glossario intoccabile

Questi termini restano uguali in TUTTE le lingue (sono il vocabolario del gioco):

> `hack`, `target`, `tier`, `reward`, `combo`, `skip`, `breach`, `detection`, `auto-hack`, `rig`, `exploit`, `proxy`, `overclock`, `scanner`, `CPU`, `RAM`, `VPN`, `Scripts`, `DET`

Anche i nomi degli upgrade (`CPU v2`, `Proxy v1`, `OC v1`) e i nomi dei target (`mail_server_04`) non si traducono.

## Struttura

```
src/config/i18n/
├── it.json    # italiano (default)
├── en.json    # inglese
└── i18n.js    # loader, espone t()
```

## i18n.js

```js
let STRINGS = null;

export async function loadI18n(lang = 'it') {
  const res = await fetch(new URL(`./${lang}.json`, import.meta.url));
  STRINGS = await res.json();
}

/** Dot notation: t("hud.day") → "GIORNO" */
export function t(key) {
  return key.split('.').reduce((o, k) => o?.[k], STRINGS) ?? `[${key}]`;
}
```

Il fallback `[${key}]` rende le chiavi mancanti visibili a schermo durante il playtest.

## main.js

Carica i18n DOPO il config, PRIMA di tutto il resto:

```js
const lang = new URLSearchParams(location.search).get('lang') || 'it';
await loadI18n(lang);
```

## JSON di traduzione

Struttura chiavi (identica in it.json e en.json):

```json
{
  "hud": {
    "day": "GIORNO",
    "actions": "ACT",
    "combo": "COMBO",
    "demo": "⚡ DEMO",
    "rigTab": "RIG [TAB] upgrade"
  },
  "hack": {
    "idle1": "In attesa di un target...",
    "idle2": "Pronto per la breach.",
    "idle3": "In standby.",
    "selectHint": "[1-4] seleziona target  [E] fine giorno",
    "hacking": "HACKING:",
    "round": "ROUND",
    "memorize": "[ MEMORIZE ]",
    "skipTimer": "SKIP [SPAZIO]"
  },
  "targets": {
    "header": "TARGETS [1-4]",
    "endDay": "[ FINE GIORNO ] [E]"
  },
  "dayEnd": {
    "title": "— FINE GIORNO {day} —",
    "detection": "Detection: {det}/{max}",
    "rigTab": "RIG [TAB]",
    "nextDay": "[ GIORNO {day} ]",
    "pressEnter": "premi INVIO",
    "detected": "RILEVATO",
    "gameOver": "Detection al massimo. Game over.",
    "daySummary": "Giorno {day} — ${money} guadagnati",
    "restart": "Ricarica per ricominciare"
  },
  "feedback": {
    "breach": "BREACH!",
    "wrong": "✗ SBAGLIATO",
    "detUp": "+1 DETECTION",
    "skip": "SKIP"
  },
  "skillTree": {
    "header": "— RIG UPGRADES —",
    "close": "[TAB] chiudi    [1-9] compra",
    "owned": "COMPRATO"
  },
  "upgrades": {
    "cpu_v2": { "desc": "Tempo di memorizzazione pattern +1.5 secondi" },
    "cpu_v3": { "desc": "Altro +1.5s di tempo memorizzazione (tot +3s)" },
    "cpu_v4": { "desc": "Ancora +2s di tempo memorizzazione (tot +5s)" },
    "ram_v2": { "desc": "+1 azione al giorno (totale 4)" },
    "ram_v3": { "desc": "+1 azione al giorno (totale 5)" },
    "ram_v4": { "desc": "+2 azioni al giorno (totale 7)" },
    "script_v1": { "desc": "Auto-hack 1 target T1 al giorno al 50% reward" },
    "script_v2": { "desc": "Auto-hack paga il 100% del reward" },
    "script_v3": { "desc": "Auto-hack su 2 target al giorno" },
    "vpn_v1": { "desc": "Detection massima +2 (7→9)" },
    "vpn_v2": { "desc": "Detection massima +3 (9→12)" },
    "vpn_v3": { "desc": "Detection massima +5 (12→17)" },
    "proxy_v1": { "desc": "Detection NON sale nei giorni dispari" },
    "proxy_v2": { "desc": "Detection -1 nei giorni dispari" },
    "exploit_v1": { "desc": "1 opzione sbagliata evidenziata in rosso" },
    "exploit_v2": { "desc": "1 opzione sbagliata rimossa dalle scelte" },
    "overclock_v1": { "desc": "Combo multiplier +0.5 per livello" },
    "overclock_v2": { "desc": "Combo 5+ raggiunge x4.0 (invece di x3.0)" },
    "scanner_v1": { "desc": "5 target nel pool giornaliero (base 4)" },
    "scanner_v2": { "desc": "6 target nel pool giornaliero" },
    "scanner_v3": { "desc": "7 target nel pool giornaliero" }
  }
}
```

Per i placeholder `{day}`, `{det}`, `{max}`, `{money}`: usa una helper:

```js
/** t("dayEnd.title", { day: 3 }) → "— FINE GIORNO 3 —" */
export function t(key, params) {
  let s = key.split('.').reduce((o, k) => o?.[k], STRINGS) ?? `[${key}]`;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      s = s.replace(`{${k}}`, v);
    }
  }
  return s;
}
```

## File da modificare

### 1. `src/ui/render-hud.js`
- `"DAY"` → `t("hud.day")`
- `"ACT"` → `t("hud.actions")`
- `"COMBO"` → `t("hud.combo")`
- `"⚡ DEMO"` → `t("hud.demo")`
- `"RIG [TAB] upgrades"` → `t("hud.rigTab")`

### 2. `src/ui/render-pattern.js`
- Idle messages → `t("hack.idle1")`, `t("hack.idle2")`, `t("hack.idle3")`
- `"[1-4] select target  [E] end day"` → `t("hack.selectHint")`
- `"HACKING:"` → `t("hack.hacking")`
- `"ROUND"` → `t("hack.round")`
- `"[ MEMORIZE ]"` → `t("hack.memorize")`
- `"SKIP [SPACE]"` → `t("hack.skipTimer")`

### 3. `src/ui/render-targets.js`
- `"TARGETS [1-4]"` → `t("targets.header")`
- `"[ END DAY ] [E]"` → `t("targets.endDay")`

### 4. `src/ui/render-day-end.js`
- Tutti i testi → usa `t("dayEnd.*", { day, det, max, money })`

### 5. `src/ui/render-feedback.js` (se esiste, altrimenti cercare dove sono i testi di feedback)
- `"BREACH!"` → `t("feedback.breach")`
- `"✗ WRONG"` → `t("feedback.wrong")`
- `"+1 DETECTION"` → `t("feedback.detUp")`
- `"SKIP"` → `t("feedback.skip")`

### 6. `src/ui/skill-tree.js`
- `"— RIG UPGRADES —"` → `t("skillTree.header")`
- `"[TAB] close    [1-9] buy"` → `t("skillTree.close")`

### 7. `src/ui/skill-tree-node.js`
- `"OWNED"` → `t("skillTree.owned")`
- `u.desc` → `t("upgrades." + u.id + ".desc")`

### 8. `src/systems/upgrade-defs.js`
- Rimuovi i campi `desc` hardcoded (le descrizioni vengono dal JSON i18n)
- `name` e `short` restano (sono gergo di gioco)

### NON toccare
- `src/ui/admin-panel.js` — è debug, resta in inglese
- `src/ui/render-utils.js` — nessuna stringa
- Nomi target, nomi upgrade, label categorie

## Test

- Scrivi test per `i18n.js`: load funziona, `t()` risolve chiavi, placeholder funzionano, chiavi mancanti mostrano `[key]`
- I test esistenti devono continuare a passare

## Ordine

1. Crea `i18n.js` + `it.json` + `en.json` + test
2. Aggiorna `main.js` per caricare i18n
3. Migra un file UI alla volta: hud → pattern → targets → day-end → feedback → skill-tree → skill-tree-node
4. Migra upgrade-defs.js (rimuovi desc, leggi da i18n)

Ogni step: test, verifica visivamente, poi avanti. Alla fine: `git add -A`, commit con messaggio descrittivo, e push.
