# Prompt: v2 — Fix activity, wallet, suoni

## ⚠️ Come lavorare

Un fix alla volta, committa spesso.

## 1. Activity log — top: 75px

Portare l'activity_log a `top: 75px`.

## 2. Activity log — "DAY N" davanti al totale

La riga di riepilogo a fine giorno deve mostrare il numero del giorno:
```
─────────────────────
DAY 3 TOTAL: $1,520
```

## 3. Activity log — scrollbar

Aggiungere scrollbar all'activity_log (CSS `overflow-y: auto` o simile). Il giocatore deve poter scrollare per vedere lo storico.

## 4. Wallet — lampeggio solo a fine giornata

Il wallet non si aggiorna in tempo reale durante l'hack. Durante l'hack il wallet mostra il totale del giorno precedente. A fine giornata (quando hack si chiude):
1. Il wallet fa un breve lampeggio/animazione (1 volta sola)
2. Il numero sale dal vecchio totale al nuovo totale (animazione contatore)

Nella testa del giocatore: l'activity segna le operazioni, a fine giornata fa il totale, solo a quel punto il totale si somma al wallet.

## 5. Bug: activity non scrolla a fondo

Nei giorni avanzati (giorno 11+) le righe nuove dell'activity sembrano finire oltre la parte visibile della finestra. L'ultima riga (compreso il TOTAL di fine giorno) non è visibile senza scroll manuale.

Fix: l'activity deve fare auto-scroll verso il basso quando vengono aggiunte nuove righe. L'ultima riga deve sempre essere visibile. Se il giocatore ha scrollato manualmente verso l'alto, non forzare lo scroll (rispettare la volontà utente). Ma se è già in fondo, restare in fondo.

## 6. Bug: suono a fine giorno 1 — solo giorno 1

C'è un suono che si sente a fine giornata 1 ma non nelle giornate successive. Il suono di cambio giorno deve suonare a fine di OGNI giornata, non solo la prima. Verificare che il trigger sia collegato al momento in cui hack_session si chiude (ogni volta).

## 7. Bug: nessun suono dopo la splash

Tra la splash e il desktop non c'è suono. Se c'era un suono di boot previsto (beep di completamento), verificare che funzioni. Se la splash ora si auto-chiude senza input, l'AudioContext potrebbe non essere inizializzato (serve un input utente per sbloccarlo). Possibile soluzione: il primo click su un'icona del desktop inizializza l'audio.

## Regole generali di coding

- **Max ~150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-v2-activity-wallet-fixes.md`) dopo aver completato tutto e committato.
