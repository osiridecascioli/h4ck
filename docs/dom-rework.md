# Prompt: v2 — Rework da Canvas a DOM

## Contesto

La v2 attuale disegna tutto su canvas (finestre, bottoni, testo, HUD). Posizionare finestre su canvas è doloroso — ogni aggiustamento richiede un prompt. Passiamo a HTML/DOM per tutta la UI, tenendo canvas solo per il decorativo.

La v1 non si tocca. Resta su canvas, funziona, non cambia.

## Architettura nuova

### Cosa diventa HTML/DOM
- Tutte le finestre (hack_session, exploit_runner, activity_log, wallet, cal)
- I bottoni dei simboli (# @ $ %)
- Il simbolo da premere
- La timer bar
- Le scritte decorative (BRUTE-FORCING AUTH...)
- Il ticker in basso
- La schermata fine giorno
- L'admin panel
- La splash screen (se possibile riusare quella attuale)

### Cosa resta su canvas (o diventa puro CSS/SVG)
- Lo sfondo del laptop (cornice, tastiera decorativa) — può essere un'immagine CSS di sfondo o un canvas decorativo dietro il DOM
- Le icone del desktop — possono essere emoji/unicode in div posizionati, non serve canvas
- Effetti visivi futuri (particelle, flash) — canvas overlay trasparente sopra il DOM, per dopo

### Struttura HTML

```html
<div id="v2-root">
  <!-- Sfondo laptop -->
  <div id="laptop-frame">
    <!-- Desktop del laptop -->
    <div id="desktop">
      <!-- Timer bar -->
      <div id="timer-bar">...</div>
      
      <!-- Icone desktop -->
      <div class="desktop-icon">📄</div>
      <div class="desktop-icon">🔒</div>
      <div class="desktop-icon">📡</div>
      
      <!-- Finestre — position: absolute, z-index per sovrapposizione -->
      <div class="terminal-window" id="exploit-runner">...</div>
      <div class="terminal-window" id="activity-log">...</div>
      <div class="terminal-window" id="wallet">...</div>
      <div class="terminal-window" id="hack-session">...</div>
      
      <!-- Widget calendario -->
      <div id="cal-widget">DAY 1</div>
    </div>
  </div>
  
  <!-- Ticker in basso, fuori dal laptop -->
  <div id="ticker">...</div>
</div>
```

### CSS finestre

Ogni `.terminal-window` ha:
- `position: absolute` con top/left/width/height in percentuale o px
- Barra titolo con nome + pallini decorativi (come prima)
- Sfondo scuro, bordo verde dim, font monospace
- Z-index: exploit_runner(1) < activity_log(2) < wallet(3) < hack_session(4)

### Posizioni finestre (dal mockup del designer)

**exploit_runner** (technobabble):
- Sinistra, taglia a metà le icone del desktop (il bordo sinistro della finestra copre metà delle icone)
- Da circa metà altezza fino quasi al fondo del desktop
- Largezza: ~30% del desktop

**activity_log** (guadagni per hack):
- Destra, sporge oltre hack_session a destra
- Da un po' sopra hack_session fino quasi al fondo
- Largezza: ~25% del desktop

**wallet** (saldo):
- Basso a destra, piccola
- Parzialmente coperta da hack_session
- Sopra activity_log
- Solo barra titolo + numero verde grande

**hack_session** (minigioco):
- Centro, la più grande
- Contiene: operazione decorativa in alto, simbolo grande al centro, 4 bottoni in basso
- Copre parzialmente tutte le altre

**cal** (calendario):
- Alto a destra, piccolo widget — com'è ora, non cambiare

## Logica di gioco

La logica (rhythm.js, day.js, state.js, input.js) resta JS pura — non cambia. Cambia solo come viene renderizzata:
- Invece di disegnare su ctx, aggiorna il DOM (innerHTML, classList, style)
- Il game loop (requestAnimationFrame) può restare per aggiornare timer bar, animazioni, ticker scroll
- I click sui bottoni diventano event listener DOM nativi (molto più semplici di hitTest su canvas)
- La tastiera resta come ora (keydown listener)

## Responsive

- Il `#laptop-frame` ha dimensioni fisse in un container che scala (come il canvas attuale)
- Min-width 900px (come deciso)
- Le finestre dentro usano posizioni assolute relative al desktop — scalano col laptop

## Cosa buttare

Tutta la UI canvas della v2 va sostituita:
- `src/v2/ui/laptop.js` → diventa CSS
- `src/v2/ui/hack-screen.js` → diventa DOM
- `src/v2/ui/hud.js` → diventa DOM
- `src/v2/ui/terminal-win.js` → diventa CSS + HTML
- `src/v2/ui/day-end.js` → diventa DOM
- `src/v2/ui/admin.js` → diventa DOM

Tenere: `src/v2/state.js`, `src/v2/rhythm.js`, `src/v2/day.js`, `src/v2/input.js` (adattare i listener).

## Funzionalità da mantenere

Tutto quello che funzionava prima deve funzionare dopo:
- 4 simboli (# @ $ %), mappati su frecce, cliccabili
- Timer 10 secondi con barra che si svuota (verde → giallo → rosso)
- Schermata fine giorno con soldi verdi, hack bianchi, TOTAL, [ENTER]
- Ticker in basso (riusare quello della v1 se possibile)
- Admin panel con pausa
- Splash screen (riusare quella della v1)
- Audio (riusare quello della v1)
- exploit_runner con techno-babble che scorre (3-4 righe per hack, flusso continuo)
- activity_log con guadagni per hack
- wallet con saldo totale verde
- Operazioni decorative nella hack_session (BRUTE-FORCING AUTH...)
- Input: Enter per splash e fine giorno, frecce/click per simboli
- Reward variabile $40-$60 a step di $5
- Job name nella barra titolo di hack_session

## ⚠️ Come lavorare — NON fare tutto in una volta

Questo rework è grosso. **Non provare a riscrivere tutto in un'unica risposta** — sbatterai sul limite di output token e il lavoro si perderà.

Lavora a step, un file alla volta, committando spesso:
1. Prima: HTML/CSS base (index-v2.html o sezione in index.html, struttura finestre, stile)
2. Poi: hack_session funzionante (simbolo + bottoni + input)
3. Poi: timer, day logic, day-end screen
4. Poi: finestre secondarie (exploit_runner, activity_log, wallet, cal)
5. Poi: ticker, admin, audio
6. Infine: pulizia file canvas v2 non più usati

Committa dopo ogni step. Se finisci i token a metà, il prossimo messaggio riprende da dove eri.

## Regole generali di coding

- **Max ~150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro. I test della logica (rhythm, day, state) devono continuare a passare. I test della UI canvas possono essere rimossi/riscritti.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-v2-dom-rework.md`) dopo aver completato tutto e committato.
