# Prompt: Window system 3/5 — Miner come programma lanciabile

> Elimina questo file dopo aver completato il lavoro. Richiede che i prompt 1-2/5 siano completati.

## Cosa fare

Il Cryptominer diventa un programma da lanciare, non una finestra che si avvia da sola.

### Icona desktop

Quando il giocatore compra Cryptominer v1, appare icona ⛏️ sul desktop (come le altre icone — hack, shop, ecc).

### Comportamento

- Click icona → apre la finestra miner E avvia il mining
- X (chiudi) → ferma il mining, niente più income finché non rilancia
- Minimize → finestra nascosta, mining CONTINUA

### Logica miner

Il tick del miner (in `cryptominer.js` o `game.js`) deve controllare: il mining funziona solo se `state.windows.miner === 'open'` O `state.windows.miner === 'minimized'`. Se `'closed'`, niente income.

Attualmente il miner si avvia automaticamente quando compri l'upgrade. Dopo questa modifica: l'upgrade sblocca l'icona, il giocatore deve lanciare il programma.

## Cosa NON fare

- Non cambiare i rate del miner
- Non toccare la botnet (prossimo prompt)

## File rilevanti

- `src/v2/cryptominer.js` — tick miner, aggiungere check stato
- `src/v2/ui/dom-miner.js` — finestra miner
- `src/v2/ui/dom-render.js` — icona desktop
- `src/v2/state.js` — icone desktop
