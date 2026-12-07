# Prompt: Aggiungi tempo di gioco al report

## Obiettivo

Il report di fine partita deve mostrare quanto è durata la run in minuti e secondi.

## Cosa fare

### 1. Tracciare il timestamp di inizio

Quando la partita inizia (primo frame di gioco, o quando lo state viene creato), salvare `state.startTime = Date.now()`.

Cercare dove viene inizializzato lo state di gioco (probabilmente in `src/game.js`) e aggiungere il campo lì.

### 2. Aggiungere la durata al report

In `src/ui/report.js`, funzione `buildReport()`, calcolare la durata:
```js
const elapsed = Date.now() - (state.startTime || Date.now());
const mins = Math.floor(elapsed / 60000);
const secs = Math.floor((elapsed % 60000) / 1000);
const playtime = `${mins}m ${secs}s`;
```

Aggiungerlo nella prima riga del report, dopo la versione:
```
HACK_RIG v0.261207.1500
Tempo: 4m 32s | Giorni: 12 | Soldi: $160200 | Spesi: $89600
```

### 3. Non contare il tempo in pausa

Se il gioco ha una pausa o se il tab è in background, il tempo non dovrebbe contare. Ma per ora va bene il tempo reale (Date.now) — è un incremental da 5 minuti, non serve precisione.

## Regole generali di coding

- **Output piccoli**: una funzione alla volta.
- **Max 150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro. Non cancellare test.
- **Commit e push** a fine lavoro.
- **Cancella questo file** (`docs/prompt-playtime-report.md`) dopo aver completato tutto e committato. Il prompt eseguito non resta nel repo.
