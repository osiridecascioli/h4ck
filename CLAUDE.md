# HACK_RIG — Project Guide

## Cosa è questo progetto

Incremental game 2D browser-based a tema hacker. Canvas + vanilla JS, zero dipendenze.
Documentazione:
- `/docs/design.md` - Spec implementabile. **Leggi questo per sviluppare.**
- `/docs/backlog.md` - Idee future, non da implementare ora.
- `/docs/notes.md` - Ragionamenti di design, decisioni prese e perché.

## Stack

- **Rendering**: HTML5 Canvas 2D
- **Linguaggio**: JavaScript vanilla (ES modules, `type="module"`)
- **Build**: Nessuno. File serviti direttamente. Usa un server locale per i moduli (`npx serve .` o `python3 -m http.server`).
- **Dipendenze esterne**: Zero. Nessun npm, nessun framework, nessun bundler.
- **Target browser**: Chrome/Firefox/Safari moderni (ultimi 2 anni)

## Struttura progetto

```
/
├── index.html          # Entry point, canvas element
├── CLAUDE.md           # Questo file
├── docs/
│   ├── design.md       # Spec implementabile (leggi questo per sviluppare)
│   ├── backlog.md      # Idee future, non da implementare ora
│   └── notes.md        # Ragionamenti di design, decisioni e perché
├── src/
│   ├── main.js         # Entry point JS, setup canvas, avvia game loop
│   ├── game.js         # Game state init e loop principale (snello)
│   ├── systems/
│   │   ├── combo.js    # Calcolo moltiplicatori combo
│   │   ├── day.js      # Logica inizio/fine giorno, progressione tutorial
│   │   ├── detection.js # Detection: crescita, game over, proxy
│   │   ├── input.js    # Gestione click e tastiera
│   │   ├── pattern.js  # Generazione pattern e confronto
│   │   ├── targets.js  # Generazione target, pool, tier
│   │   └── upgrades.js # Definizioni e logica acquisto upgrade
│   ├── ui/
│   │   ├── admin-panel.js    # Pannello admin/debug
│   │   ├── render-day-end.js # Schermata fine giorno
│   │   ├── render-feedback.js # Flash, numeri che volano
│   │   ├── render-hud.js     # Soldi, detection, giorno, azioni
│   │   ├── render-pattern.js # Area hack, timer, opzioni
│   │   ├── render-targets.js # Lista target con stati
│   │   ├── render-utils.js   # Utility rendering condivise
│   │   ├── rig.js            # UI rig (upgrade screen)
│   │   └── rig-node.js       # Nodo upgrade + tooltip
│   └── utils/
│       └── constants.js # Costanti di gioco
├── test/               # Test unitari (node:test)
└── tools/
    └── simulate.py     # Simulatore build per bilanciamento
```

## Regole per i file

- **Max ~150 righe per file**. È un target, non un hard cap. Se un file ha 160 righe leggibili, va bene. Mai sacrificare leggibilità per stare sotto il numero — niente one-liner, niente compressione artificiale. Se serve accorciare, spezza in un altro modulo con responsabilità chiara.
- **Ogni nuova feature deve avere test**. Non solo fixare i test che rompono: aggiungere test per il comportamento nuovo.
- **Lancia i test dopo ogni modifica**: `node --test 'test/*.test.js'`

## Architettura

### Game Loop

```js
function gameLoop(timestamp) {
  const dt = timestamp - lastTime;
  lastTime = timestamp;
  update(dt);
  render(ctx);
  requestAnimationFrame(gameLoop);
}
```

- `update(dt)` aggiorna lo stato (input, logica, transizioni)
- `render(ctx)` disegna tutto sul canvas
- Lo stato di gioco è un oggetto JS semplice, non una classe con ereditarietà complessa

### State Management

Stato globale singolo passato per riferimento. No Redux, no event bus complessi.

```js
const gameState = {
  money: 0,
  day: 1,
  actionsLeft: 3,
  actionsPerDay: 3,
  combo: 0,
  detection: 0,
  upgrades: { cpu: 0, ram: 0, scripts: 0 },
  targets: [],
  phase: 'gameplay', // 'menu' | 'gameplay' | 'hacking' | 'ending'
  rig: { level: 0 },
  // ...
};
```

### Scene System

Ogni "schermata" è una scene con `update(state, dt)` e `render(state, ctx)`.
La scene attiva è determinata da `state.phase`.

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
- 7 categorie upgrade: CPU (tempo), RAM (azioni), Scripts (automazione), VPN (detection max), Proxy (riduzione detection), Exploit Kit (vantaggio pattern), Overclock (combo)
- 1 nome = 1 funzione, ogni upgrade fa una sola cosa
- Tier 1 con 3 varianti (mail/web/dns), tier 2+ da definire
- Combo multiplier: x1.0 → x3.0 (x4.0 con Overclock v2)
- Detection max: 5 (base), aumentabile con VPN. NON si resetta, +1/giorno. Sperimentale.
- Regola d'oro bilanciamento: il prossimo upgrade costa ~1-2 giorni di guadagno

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
- Non ottimizzare prematuramente — il gioco è piccolo, Canvas 2D è veloce
- Non aggiungere trama/narrativa senza una sessione di design dedicata
