# Prompt: Rename e riconfigurazione post-playtest

## Obiettivo

Rename globali e aggiornamento configurazione dopo il primo playtest. Nessun cambio di logica, solo naming e valori in config.

## 1. Target → Job

Rename globale, stesso approccio del rename skill-tree → rig.

### Variabili e funzioni
- `target` → `job` (singolare)
- `targets` → `jobs` (plurale)
- `targetBoxes` → `jobBoxes`
- `targetScroll` → `jobScroll`
- `generateTargets` → `generateJobs`
- `getUnlockedTiers` → invariato (i tier non cambiano nome)

### File coinvolti
- `src/systems/targets.js` → `src/systems/jobs.js`
- `src/systems/target-defs.js` → `src/systems/job-defs.js`
- `src/ui/render-targets.js` → `src/ui/render-jobs.js`
- `src/game.js`
- `src/input.js`
- `src/main.js`
- `src/systems/day.js`
- `src/systems/hack.js`
- `src/ui/render.js`
- `src/ui/render-day-end.js`
- `src/ui/render-pattern.js`
- `src/ui/admin-panel.js`
- Tutti i test che riferiscono target

### I18n (`it.json` e `en.json`)
- Sezione `"targets"` → `"jobs"`
- `t("targets.header")` → `t("jobs.header")`
- Header: `"TARGETS [1-4]"` → `"JOBS [1-4]"` (it) / `"JOBS [1-4]"` (en)
- `t("targets.endDay")` → `t("jobs.endDay")`

## 2. CPU → Decoder

### Upgrade IDs
- `cpu_v2` → `decoder_v2`
- `cpu_v3` → `decoder_v3`
- `cpu_v4` → `decoder_v4`

### In upgrade-defs.js
- Nomi: `"CPU v2"` → `"Decoder v2"`, ecc.
- Categoria: `"cpu"` → `"decoder"`

### In game-config.json
- Sezione `upgrades`: rinominare le chiavi `cpu_v2/v3/v4` → `decoder_v2/v3/v4`
- `categoryUnlockDay`: `"cpu"` → `"decoder"`
- Categoria in UPGRADE_CATEGORIES: `{ id: 'cpu', label: 'CPU' }` → `{ id: 'decoder', label: 'DECODER' }`

### I18n
- Chiavi `upgrades.cpu_v2` → `upgrades.decoder_v2`, ecc.
- Descrizioni: aggiornare "tempo di memorizzazione" → "il decoder pre-processa la crittografia, +X secondi per leggere i dati" (o simile, coerente col flavor hacker)

## 3. RAM con GB

Solo naming, nessun cambio meccanico.

### In upgrade-defs.js
- `"RAM v2"` → `"RAM 16GB"`
- `"RAM v3"` → `"RAM 32GB"`
- `"RAM v4"` → `"RAM 64GB"`

### In i18n
- Descrizioni: `"+1 azione al giorno (totale 4)"` → `"+1 processo parallelo al giorno (totale 4)"` (o lasciare "azione", da decidere)

## 4. Ordine sblocco categorie

In `game-config.json`, sezione `categoryUnlockDay`:

```json
{
  "decoder": 2,
  "scanner": 3,
  "ram": 4,
  "vpn": 5,
  "scripts": 6,
  "exploit": 7,
  "overclock": 8,
  "proxy": 9
}
```

## 5. Titolo finale

Nella schermata REPORT, cambiare `"SYSTEM COMPROMISED"` → `"MEGACORP BREACHED"` (o candidato scelto). Aggiornare in i18n sia it.json che en.json.

## Regole

- Rename meccanico, nessun cambio di logica
- Cerca-e-sostituisci, nessuna riga deve più contenere i vecchi nomi
- Max 150 righe per file
- Lancia i test dopo ogni modifica: `node --test 'test/*.test.js'`
- `git add -A`, commit con messaggio descrittivo, e push
