# Prompt: HUD progressivo — mostra gli elementi solo quando servono

## Obiettivo

La detection (DET) nell'HUD appare solo quando diventa rilevante. Prima è nascosta. Questo riduce il rumore visivo nei primi giorni e fa sentire la detection come una minaccia che "arriva", non qualcosa di sempre presente.

## Cosa cambiare

### `src/ui/render-hud.js` — Detection bar

La detection bar (righe 50-68 circa, blocco "Detection bar") deve apparire solo se **almeno una** di queste condizioni è vera:

```js
const showDetection = state.detection > 0 || state.day >= 3;
```

- `state.detection > 0`: il giocatore ha già sbagliato un hack (anche al giorno 1)
- `state.day >= 3`: la detection inizia a crescere automaticamente

Se `showDetection` è false, non disegnare il blocco DET (label, barra, numeri). Lo spazio resta vuoto — non spostare altri elementi per riempirlo.

### Prima apparizione — nessuna animazione

Quando la detection appare per la prima volta, appare e basta. Niente fade-in o animazione per ora — lo aggiungiamo nel polish se serve.

## Cosa NON cambiare

- Il combo già si nasconde quando è 0 (riga 71). Lasciarlo così.
- Il RIG [TAB] già si nasconde prima del giorno 2 (riga 90). Lasciarlo così.
- Money, Day, Actions: sempre visibili. Non toccarli.
- La logica di detection (crescita, game over) non cambia — cambia solo la **visualizzazione**.

## Test

- Verifica visivamente: giorno 1, niente DET visibile
- Sbaglia un hack al giorno 1: DET appare
- Giorno 3 senza errori: DET appare comunque
- La barra mostra i valori corretti quando appare

## Regole

- Modifica piccola, solo `render-hud.js`
- Max 150 righe per file
- Lancia i test dopo la modifica: `node --test 'test/*.test.js'`
- `git add -A`, commit con messaggio descrittivo, e push
