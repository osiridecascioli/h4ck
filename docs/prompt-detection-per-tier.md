# Prompt: Detection per tier + comunicazione visiva DET

## Obiettivo

La detection non viene percepita dai giocatori (3/3 tester rispondono "indifferenza"). Due cause: (1) sbagliare fa sempre +1 DET indipendentemente dal tier, (2) il rischio non è visibile prima di scegliere un job. Questa feature risolve entrambe.

## Regole generali di coding

- **Output piccoli**: una funzione alla volta, verifica che funzioni, poi la prossima.
- **Max 150 righe per file**. Se un file supera le 150 righe, spezzalo in moduli con responsabilità chiara.
- **Test obbligatori**: a fine coding, aggiungere test per il comportamento nuovo, far girare `node --test 'test/*.test.js'`, fixare eventuali test rotti. Non cancellare MAI test esistenti.
- **Aggiornare `docs/design.md`** con le modifiche fatte (sezione detection, job card).
- **Hook pre-commit**: c'è un hook `.git/hooks/pre-commit` che aggiorna `src/version.js` automaticamente. Verificare UNA volta che funzioni correttamente (fai un commit di prova se serve), poi non toccarlo più.
- **Commit e push** a fine lavoro (a meno che non specificato diversamente).

## 1. Detection proporzionale al tier

**File**: `src/systems/hack.js`, funzione `finishFeedback()`, riga 136.

Ora:
```js
state.detection += 1;
```

Cambiare in:
```js
const tier = h.job.variant ? h.job.variant.tier : 1;
state.detection += tier;
```

Valori:
- T1 fail → +1 DET (invariato)
- T2 fail → +2 DET
- T3 fail → +3 DET (con det max base 7, è quasi metà barra)

**Aggiornare il flying text** (stessa funzione, riga 141): da `t('feedback.failed')` a includere il delta DET. Esempio: "FAILED! +3 DET". Se serve una nuova chiave i18n, aggiungerla in `src/config/i18n/it.json` e `en.json`.

**NON toccare** `src/systems/finale.js` — il finale resta +1 DET per errore (è già punitivo col multi-round).

## 2. Rischio DET visibile sulla job card

**File**: `src/ui/render-job-card.js`, riga 95.

Ora:
```js
line2 = `T${tier} ${varLabel} • ${actCost} ACT`;
```

Per T2 e T3, aggiungere indicatore di rischio:
```js
const detRisk = tier >= 2 ? ` • ⚠+${tier} DET` : '';
line2 = `T${tier} ${varLabel} • ${actCost} ACT${detRisk}`;
```

La parte `⚠+N DET` deve essere in colore warning: giallo per T2, magenta per T3. Se la riga attuale è un singolo `fillText`, potrebbe servire spezzarla in due `fillText` con colori diversi (misurare la larghezza della prima parte, poi disegnare la seconda con offset).

Per T1 non serve indicatore — è il default, +1 non spaventa e non vogliamo riempire di info.

## 3. Flash detection nel day-end

**File**: `src/ui/render-day-end.js`, overlay fine giorno.

Quando la detection è salita durante il giorno (per errori o per crescita giornaliera), il testo detection nel day-end (riga 38) deve pulsare 2-3 volte nei primi ~1.5 secondi. Non un popup — il testo che c'è già pulsa tra il colore attuale e magenta brillante, poi si stabilizza.

Implementazione:
- Aggiungere un campo `state.detGainedToday` (tipo number, default 0).
- In `src/systems/hack.js`, quando la detection sale per errore, incrementare `state.detGainedToday += tier`.
- In `src/systems/day.js`, a inizio giorno (dove si resetta lo stato giornaliero), azzerare `state.detGainedToday = 0`. Anche dopo la crescita giornaliera detection, se sale, aggiungere il delta a `detGainedToday`.
- Nel render del day-end, se `state.detGainedToday > 0`, usare il `dt` del render loop per calcolare un'animazione pulse: `Math.sin(elapsed * frequenza)` mappato su alpha o interpolazione colore, per ~1.5 secondi (3 cicli a ~2Hz), poi fermo.

## 4. Aggiornare il simulatore

**File**: `tools/simulate.py`, riga 158.

Ora:
```python
self.det += 1
```

Cambiare in:
```python
self.det += tier
```

Il `tier` è già disponibile nel loop `for tier in pool:`.

## Cosa NON fare

- Niente popup, alert, modal o overlay aggiuntivi — solo feedback visivo inline
- Non toccare i prezzi (`game-config.json` è già ribilanciato v1.75)
- Non toccare il finale (`finale.js` resta +1 det per errore)
- Non aggiungere detection per tier al `game-config.json` — i valori sono semplici (det = tier), non serve configurabilità

## File toccati (riepilogo)

1. `src/systems/hack.js` — detection += tier, flying text con delta
2. `src/ui/render-job-card.js` — indicatore ⚠+N DET su T2/T3
3. `src/ui/render-day-end.js` — pulse detection se salita
4. `src/systems/day.js` — reset/tracking detGainedToday
5. `src/game.js` — init detGainedToday nello state (se lo state è inizializzato lì)
6. `src/config/i18n/it.json` + `en.json` — eventuali nuove chiavi
7. `tools/simulate.py` — det += tier
8. `docs/design.md` — documentare detection per tier
9. `test/` — test nuovi per detection per tier
