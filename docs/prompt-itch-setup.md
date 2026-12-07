# Prompt: Preparare il gioco per itch.io

## Obiettivo

Pubblicare HACK_RIG su itch.io come gioco browser HTML5 giocabile. Non serve account itch — questo prompt prepara i file e la descrizione. L'upload lo fa il dev manualmente.

## Contesto gioco

Leggi `docs/design.md` per il concept completo. In sintesi:

- **HACK_RIG**: incremental/clicker ibrido con minigame a tema hacker
- **Piattaforma**: browser (Canvas 2D + vanilla JS), solo desktop
- **Durata**: ~5 minuti, una run, niente prestigio
- **Stack**: zero dipendenze, ES modules, serviti direttamente
- **Lingue**: inglese (default) e italiano (pulsante in-game per cambiare)

## 1. Preparare la build per itch

Itch.io per giochi HTML5 vuole uno ZIP con un `index.html` come entry point. Il nostro progetto funziona già così — `index.html` alla root.

Creare uno script `tools/build-itch.sh` che:
1. Crea una cartella temporanea `build/`
2. Copia tutti i file necessari: `index.html`, `src/` (tutto), nient'altro
3. NON copiare: `docs/`, `tools/`, `test/`, `.git/`, `.claude/`, `CLAUDE.md`, `data/`
4. Zippa `build/` in `build/hack-rig.zip`
5. Stampa il path dello zip e la dimensione

Lo zip deve funzionare: aprendo `index.html` dal contenuto dello zip, il gioco deve partire.

**Nota**: il gioco usa ES modules (`type="module"`), che richiedono un server HTTP. itch.io serve i file HTML5 in un iframe da un suo server, quindi funziona. Ma aprendo lo zip in locale non funzionerà — questo è normale.

## 2. Scrivere la pagina itch

Creare `docs/itch-page.md` con il testo per la pagina itch.io:

### Titolo
HACK_RIG

### Tagline (breve, una riga)
Build your rig. Hack the planet. 5 minutes.

### Descrizione (per la pagina)

Tono: diretto, un po' arrogante, hacker vibes. Non corporate, non marketing speak. Come se un hacker avesse scritto la descrizione.

Deve includere:
- Cosa fai: hacker, parti dal basso, potenzi il rig, hackeri target sempre più grossi
- Come funziona: scegli target → memorizza pattern → rispondi a memoria → fai soldi → compra upgrade
- Quanto dura: ~5 minuti, una run
- Cosa NON è: non è idle, non è pay-to-win, non ha tutorial — impari giocando
- Nota: alpha build, feedback benvenuto

### Tag itch.io suggeriti
`hacking`, `incremental`, `clicker`, `browser`, `short`, `singleplayer`, `free`

### Impostazioni itch consigliate
- **Kind of project**: HTML
- **Pricing**: Free / Name your price
- **Viewport dimensions**: 960 x 640 (o quello che usa il canvas — verificare in `index.html`)
- **Fullscreen button**: Yes
- **SharedArrayBuffer**: No (non serve)
- **Mobile friendly**: No

## 3. Screenshot

Non automatizzabile — il dev farà screenshot manualmente. Ma suggerire i momenti migliori:
1. Day 7-8 con upgrade comprati, target list piena, hack in corso
2. RIG screen con nodi upgrade
3. Day-end overlay con detection alta
4. Finale hack (MEGACORP_MAINFRAME)

## Regole generali di coding

- **Output piccoli**: una funzione alla volta.
- **Max 150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro. Non cancellare test.
- **Commit e push** a fine lavoro.
- **Cancella questo file** (`docs/prompt-itch-setup.md`) dopo aver completato tutto e committato. Il prompt eseguito non resta nel repo.
