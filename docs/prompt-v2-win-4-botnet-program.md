# Prompt: Window system 4/5 — Botnet come programma lanciabile

> Elimina questo file dopo aver completato il lavoro. Richiede che i prompt 1-3/5 siano completati.

## Cosa fare

La Botnet diventa un programma da lanciare, stessa logica del miner (prompt 3).

### Icona desktop

Quando il giocatore compra Botnet v1, appare icona 👾 sul desktop.

### Comportamento

- Click icona → apre la finestra botnet (con splash "BOTNET INITIALIZED..." se è la prima volta) E avvia gli hack passivi
- X (chiudi) → ferma gli hack passivi
- Minimize → finestra nascosta, hack passivi CONTINUANO

### Logica botnet

Il tick della botnet (in `game.js`) deve controllare: gli hack passivi funzionano solo se `state.windows.botnet === 'open'` O `state.windows.botnet === 'minimized'`. Se `'closed'`, niente hack passivi.

Attualmente la botnet si avvia automaticamente. Dopo questa modifica: l'upgrade sblocca l'icona, il giocatore deve lanciare il programma.

## Cosa NON fare

- Non cambiare la logica degli hack passivi (frequenza, reward, pausa durante shop)
- Non cambiare lo splash di attivazione (già implementato)

## File rilevanti

- `src/v2/game.js` — tick botnet, aggiungere check stato
- `src/v2/ui/dom-botnet.js` — finestra botnet
- `src/v2/ui/dom-render.js` — icona desktop
- `src/v2/state.js` — icone desktop
