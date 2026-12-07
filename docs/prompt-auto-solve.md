# Prompt: Auto-solve per playtest

## Obiettivo

Aggiungere un toggle nell'admin panel che evidenzia sempre l'opzione corretta durante la fase CHOOSE. Per il playtest del designer — permette di verificare il flusso di gioco senza spendere energie mentali sui pattern.

## Meccanica

### Toggle
- Nuovo pulsante nell'admin panel: "Solve" ON/OFF
- Stato in `state.autoSolve` (boolean, default false)
- Visibile solo quando l'admin panel è aperto

### Comportamento quando attivo
- Durante la fase CHOOSE, l'opzione corretta ha un bordo verde brillante (o altro indicatore inequivocabile)
- Il giocatore clicca comunque — non è auto-play, è solo un hint permanente
- Funziona su tutti i tier, incluso il finale multi-round

### Dove cambiare
- `src/ui/admin-panel.js`: aggiungere il toggle
- `src/ui/render-options.js` (o dove si disegnano le opzioni in CHOOSE): se `state.autoSolve`, disegnare il bordo verde sull'opzione con `isCorrect === true`
- `src/game.js`: aggiungere `autoSolve: false` a `createState()`

## Regole

- Solo UI, nessun cambio di logica di gioco
- Il solve hint non appare se autoSolve è false
- Max 150 righe per file
- Lancia i test dopo la modifica: `node --test 'test/*.test.js'`
- `git add -A`, commit con messaggio descrittivo, e push
