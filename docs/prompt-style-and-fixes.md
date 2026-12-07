# Prompt: Style guide (bianco primario) + bugfix

## Obiettivo

Applicare la style guide emersa dall'analisi estetica: il testo primario diventa bianco, il verde diventa il colore del successo/soldi. Fix di contrasto sui grigi e bugfix minori.

## 1. Palette: bianco primario

Ispirazione: Midnight Protocol. Il verde neon come colore di tutto è cliché e stancante. Il bianco è più leggibile, più elegante, e rende il verde *speciale*.

### Modifiche a `src/utils/constants.js`

Aggiungere/modificare nella palette COLORS:
```js
text: '#e0e0e0',       // NUOVO — testo primario (era verde)
textDim: '#aaaaaa',     // NUOVO — testo secondario (sostituisce grayLight per testo)
gray: '#777777',        // ERA #555555 — alzato per contrasto (3.3:1 → 5:1)
grayLight: '#999999',   // ERA #888888 — alzato leggermente
```

Il `green` (#00ff41) **resta** ma si usa SOLO per:
- Soldi ($)
- Breach riuscita / job "hacked"
- Flash positivo
- Reward flying text

### Dove cambiare

Cercare tutti i posti che usano `COLORS.green` per testo generico e sostituire con `COLORS.text`. Cercare tutti i posti che usano `COLORS.grayLight` per testo secondario leggibile e valutare se serve `COLORS.textDim`.

NON cambiare `COLORS.green` dove è usato per soldi, breach, reward — lì resta verde.

Posti probabili da cambiare (verificare uno per uno):
- HUD: label "DET", "COMBO" — probabilmente `text` o `cyan`
- Job card: nome job available — `text` invece di `white` o `green`
- Day-end: stats secondarie — `textDim` invece di `grayLight`
- Game over: "Day N - $X earned" — `textDim` (ora è `gray` = illeggibile)
- RIG: nomi upgrade, descrizioni — `text`/`textDim`
- Pattern area: testo idle — `textDim`

### Regola di contrasto

Su sfondo `#0a0a0a`:
- Testo primario (`text` #e0e0e0): 14.4:1 ✅
- Testo secondario (`textDim` #aaa): 7.5:1 ✅
- Testo terziario (`grayLight` #999): 6.3:1 ✅
- Decorativo/disabilitato (`gray` #777): 5:1 ✅ (minimo accettabile)
- Background/bordi (`grayDark` #333): 1.9:1 — OK per bordi, MAI per testo

**Regola**: `grayDark` non si usa MAI per testo leggibile. Solo per bordi, separatori, sfondo card.

## 2. Bugfix: "[1-4]" hardcoded

### File: `src/config/i18n/it.json` e `en.json`

La chiave `hack.selectHint` ha "[1-4]" hardcoded:
```json
"selectHint": "[1-4] select job  [E] end day"
```

Il numero di job cambia (giorno 1 = 2 job, giorno 5+ = 4-7 con Scanner). Rendere dinamico con placeholder:

```json
"selectHint": "[1-{n}] select job  [E] end day"
```

Nel codice che usa `t('hack.selectHint')` (in `src/ui/render-pattern.js` riga 44), passare il parametro:
```js
t('hack.selectHint', { n: state.jobs.length })
```

### Chiave `jobs.header` unused

La chiave `jobs.header`: "JOBS [1-4]" nei JSON non è usata dal codice (render-jobs.js calcola il numero direttamente). Rimuoverla dai JSON per evitare confusione.

## 3. Bugfix: contrasto game over

Il testo "Day N — $X" nella schermata game over usa `COLORS.gray` (#555) su sfondo scuro — illeggibile. Cambiare a `COLORS.textDim` o `COLORS.grayLight` (dopo il bump a #999).

File: `src/ui/render-day-end.js`, funzione `drawGameOver()`.

## Regole generali di coding

- **Output piccoli**: una funzione alla volta.
- **Max 150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro. Non cancellare test.
- **Aggiornare `docs/design.md`** con la nuova palette.
- **Commit e push** a fine lavoro. Poi deploy: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-style-and-fixes.md`) dopo aver completato tutto e committato.
