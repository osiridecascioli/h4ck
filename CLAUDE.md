# HACK_RIG — Project Guide

## Cosa è questo progetto

Incremental game browser-based a tema hacker. DOM + vanilla JS, zero dipendenze.
Stiamo sviluppando la **v2** (incremental/casual, rhythm-hack, desktop hub). La v1 (memory + detection tattica) è archiviata al tag git `v1.0-pre-casual`.

Documentazione:
- `/docs/design.md` - Spec implementabile v2. **Leggi questo per sviluppare.**
- `/docs/backlog.md` - Idee future, non da implementare ora.
- `/docs/notes.md` - Ragionamenti di design, decisioni prese e perché.

## Stack

- **Rendering**: DOM (v2). La v1 usava Canvas 2D.
- **Linguaggio**: JavaScript vanilla (ES modules, `type="module"`)
- **Build**: Nessuno. File serviti direttamente. Usa un server locale per i moduli (`npx serve .` o `python3 -m http.server`).
- **Dipendenze esterne**: Zero. Nessun npm, nessun framework, nessun bundler.
- **Target browser**: Chrome/Firefox/Safari moderni (ultimi 2 anni)

## Struttura progetto

```
/
├── index.html          # Entry point (v2 default, v1 via ?v1)
├── CLAUDE.md           # Questo file
├── docs/
│   ├── design.md       # Spec implementabile v2
│   ├── backlog.md      # Idee future
│   └── notes.md        # Ragionamenti di design
├── src/
│   ├── main.js         # Entry point v1 (non toccare)
│   ├── main-v2.js      # Entry point v2, setup DOM, avvia game loop
│   ├── v2/
│   │   ├── game.js     # Game loop e orchestrazione v2
│   │   ├── state.js    # Stato iniziale v2
│   │   ├── rhythm.js   # Minigame rhythm-hack (meccanica core)
│   │   ├── hack-log.js # Flavour text, exploit log, earnings log
│   │   ├── day.js      # Logica giorno (timer reale)
│   │   ├── jobs.js     # Pool job, estrazione random
│   │   ├── upgrades.js # Logica acquisto upgrade
│   │   ├── cryptominer.js # Passive income
│   │   ├── input.js    # Gestione input v2
│   │   ├── data/
│   │   │   ├── upgrades.js  # Definizioni upgrade (centralizzato)
│   │   │   ├── rig-layout.js # Layout colonne shop
│   │   │   └── run-log.js    # Log partita per report
│   │   └── ui/
│   │       ├── dom-windows.js # Finestre desktop trascinabili
│   │       ├── dom-splash.js  # Boot sequence
│   │       ├── dom-jobs.js    # UI job durante hack
│   │       ├── dom-rig.js     # Shop/rig upgrade
│   │       ├── dom-ticker.js  # Newsfeed
│   │       ├── dom-logs.js    # Activity log
│   │       ├── dom-miner.js   # UI cryptominer
│   │       ├── dom-admin.js   # Admin panel (F2)
│   │       ├── dom-reboot.js  # Animazione reboot
│   │       ├── dom-render.js  # Render orchestration
│   │       ├── tooltip.js     # Tooltip upgrade
│   │       └── v2.css         # Stili v2
│   ├── systems/        # Sistemi v1 (non toccare)
│   ├── ui/             # UI v1 (non toccare)
│   └── utils/
│       └── constants.js # Costanti condivise
├── test/               # Test unitari (node:test)
└── tools/
    └── simulate.py     # Simulatore build per bilanciamento
```

## Regole per i file

- **Max ~150 righe per file — ENFORCED**. Ogni file che tocchi deve finire sotto 150 righe. Se una modifica porta un file sopra 150, splitta prima di committare — non "dopo", non "in un follow-up". Se il file era già sopra 150 prima della tua modifica, splittalo comunque: hai toccato il file, è responsabilità tua. Eccezione: 150-170 righe è accettabile SOLO se il file ha una singola responsabilità e spezzarlo creerebbe moduli senza senso. Sopra 170 non ci sono eccezioni. Per splittare: identifica una responsabilità secondaria (dati, helper, sotto-feature) e muovila in un file nuovo con nome chiaro. Non comprimere il codice (niente one-liner, niente rimozione di whitespace) — splitta.
- **Ogni funzione pura esportata deve avere test — ENFORCED**. Se aggiungi o modifichi una funzione esportata che è testabile in Node (niente DOM), scrivi il test nello stesso commit. Non "dopo", non "in un follow-up". Se tocchi un file che ha funzioni esportate senza test, aggiungili. I test vanno in `test/` con naming `v2-<modulo>.test.js`.
- **Lancia i test dopo ogni modifica**: `node --test 'test/*.test.js'`
- **Nessun array senza cap**. È un gioco incrementale, le sessioni durano a lungo. Ogni array che cresce nel tempo deve avere un limite esplicito (`.shift()` quando supera il max). Se ne trovi uno senza, aggiungilo.

## Architettura (v2)

### Game Loop

```js
function gameLoop(timestamp) {
  const dt = timestamp - lastTime;
  lastTime = timestamp;
  update(state, dt);
  requestAnimationFrame(gameLoop);
}
```

- `update(state, dt)` aggiorna logica (timer giorno, miner, automazione)
- Il rendering è DOM-driven (aggiornamenti diretti sugli elementi)
- Lo stato di gioco è un oggetto JS semplice in `src/v2/state.js`

### State Management

Stato globale singolo passato per riferimento. No Redux, no event bus complessi.

### Fasi

La fase attiva è determinata da `state.phase`: `'splash'` | `'desktop'` | `'hacking'` | `'report'`.

## Convenzioni di codice

### Naming
- **Variabili e funzioni**: `camelCase`
- **Costanti**: `UPPER_SNAKE_CASE`
- **File**: `kebab-case.js`
- **Nessuna classe** se non strettamente necessario. Preferisci oggetti plain e funzioni.

### Documentazione
- JSDoc per tutte le funzioni esportate
- Commenti inline solo dove il "perché" non è ovvio

### Stile
- Niente semicolumn (`;`) — il progetto usa ASI (Automatic Semicolon Insertion). No, **usa il punto e virgola**. Meglio esplicito.
- `const` di default, `let` solo se necessario, mai `var`
- Arrow functions per callback, `function` per dichiarazioni top-level
- Early return per ridurre nesting

### Esempio

```js
/** Calcola il moltiplicatore combo per il giorno corrente. */
function getComboMultiplier(comboCount) {
  if (comboCount <= 1) return 1.0;
  if (comboCount === 2) return 1.5;
  if (comboCount === 3) return 2.0;
  if (comboCount === 4) return 2.5;
  return 3.0;
}
```

## Costanti di design (da `/docs/design.md`)

- Durata partita: ~5 minuti, ~13 giorni di gioco
- Giorno: 10 secondi reali (base), estendibile con CPU
- Meccanica core: rhythm-hack (simboli in sequenza, 4 tasti)
- 8 categorie upgrade: CPU (tempo giorno), RAM (prerequisito software), Decoder (automazione), Cryptominer (passive income), Botnet (full auto), Network (sblocco job), VPN (reward bonus), Overclock (velocità automazione)
- 1 nome = 1 funzione, ogni upgrade fa una sola cosa
- 3 tipi job: mail / web / dns, sbloccati progressivamente
- Combo multiplier: x1.0 → x3.0
- Cadenza costante: il prossimo upgrade costa ~1-2 giorni di guadagno

## Comandi utili

```bash
# Servire il gioco in locale
npx serve . -p 8080

# Alternativa senza npm
python3 -m http.server 8080

# Lanciare i test unitari
node --test 'test/*.test.js'

# Deploy su itch.io (dopo commit e push git)
bash tools/build-itch.sh --push
```

## Cosa NON fare

- Non aggiungere dipendenze npm
- Non usare TypeScript (vanilla JS con JSDoc è sufficiente)
- Non usare classi con ereditarietà profonda — preferisci composizione
- Non ottimizzare prematuramente — il gioco è piccolo
- Non aggiungere trama/narrativa senza una sessione di design dedicata
