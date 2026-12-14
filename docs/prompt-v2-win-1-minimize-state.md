# Prompt: Window system 1/5 — Stato minimized e bottone minimize

> Elimina questo file dopo aver completato il lavoro.

## Cosa fare

### 1. Stato minimized in state.windows

Ogni finestra in `state.windows` passa da booleano (`true/false`) a stringa: `'closed'`, `'open'`, `'minimized'`. Aggiorna `state.js` e tutti i punti che leggono/scrivono `state.windows.*`.

Attenzione: ci saranno molti punti che fanno `if (state.windows.shop)` — vanno cambiati in `if (state.windows.shop === 'open')` o `if (state.windows.shop !== 'closed')` a seconda del contesto. Fai una ricerca sistematica.

### 2. Bottone minimize nelle finestre

Aggiungi un bottone minimize (trattino `—`) accanto alla X in ogni finestra. Click → stato passa a `minimized`, finestra nascosta.

Finestre minimizzabili: activity_log, hack_session, shop, miner, botnet.
Finestre NON minimizzabili (solo X): exploit_runner.

Stile: stesso della X, affiancato a sinistra della X.

## Cosa NON fare

- Non aggiungere ancora la taskbar (prossimo prompt)
- Non cambiare la logica di miner/botnet
- Non riscrivere file interi — Edit incrementali

## File rilevanti

- `src/v2/state.js` — stato finestre
- `src/v2/ui/dom-windows.js` — apertura/chiusura finestre
- `src/v2/ui/v2.css` — stile bottone minimize
