# HACK_RIG — Estetica: Riferimenti e Decisioni

> Da riprendere dopo il playtest. Non per la sessione di sviluppo corrente.

---

## Stato attuale

Sfondo scuro, neon verde/ciano/magenta, font monospace. Minimalista. Funziona ma non è "curato".

## Approccio

Guardare giochi specifici per le parti specifiche di HACK_RIG, scegliere 2-3 come "nord estetico", estrarre una mini style guide (3-4 regole) da usare come riferimento per tutti i prompt di coding visivi.

## Giochi da guardare

| Gioco | Guarda cosa | Perché |
|-------|------------|--------|
| Hacknet | UI terminale, animazione breach | Stesso tema, estetica terminal pulita |
| Bitburner | HUD hacker, layout info-dense | Incremental + hacker, stesso incrocio |
| Universal Paperclips | Minimalismo che funziona | Prova che poco basta se è curato |
| SHENZHEN I/O | Puzzle HUD, clean ma denso | Zachtronics fa UI info-dense leggibile |
| Invisible Inc. | Feedback azioni, detection UI | Come comunicano "sei in pericolo" visivamente |
| Inscryption | Transizioni, atmosfera con poco | Low budget ma altissima atmosfera |

## Canvas vs DOM

Regola decisa: **canvas per il gameplay, DOM per il resto** (bottoni, tooltip, splash, form). Non serve decisione architettonica grande.

## Animazioni — priorità

### Per il playtest
- Splash/boot screen
- Flash verde su breach riuscita
- Flash rosso su detection +1

### Subito dopo il playtest
- Upgrade comprato — feedback soddisfacente (flash nodo)
- Numeri $ che volano verso il totale

### Con calma
- Screen shake su combo alto
- Animazione auto-hack a inizio giorno
- Particelle/cascata Matrix

### Nota sulla breach
La vedi 30+ volte a partita. Deve essere soddisfacente ma non fastidiosa alla ripetizione. Breve (200-300ms), non bloccante, variazione minima (intensità scala col combo?).

## Mobile

Ultimo punto. Il refactoring è gestibile (due colonne → due schermate con swipe/tab) ma tanto lavoro per poca audience ora. Backlog.
