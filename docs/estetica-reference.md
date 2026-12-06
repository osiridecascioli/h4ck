# HACK_RIG — Estetica: Riferimenti e Decisioni

---

## Stato attuale

Sfondo scuro, neon verde/ciano/magenta, font monospace. Minimalista. Funziona ma non è "curato".

## Approccio

Guardare giochi mirati per le parti specifiche di HACK_RIG. Estrarre cosa funziona e cosa no per noi. Poi sintetizzare una style guide.

## Principi emersi

- **No muri di testo**: anche se il tema è hacker, il pubblico non è programmatori. Meglio un effetto visivo che comunica "hacking" (alla Matrix) che testo realistico che guardi e non capisci.
- **Aria**: gli elementi hanno bisogno di spazio. Layout denso ≠ layout pieno.
- **Leggibilità > realismo**: il gioco deve sembrare un film su un hacker, non un vero terminale.

## Analisi riferimenti

### Hacknet
- **Guardato per**: UI terminale, animazione breach, tema identico
- **Pro**: boot sequence bella, estetica terminal coerente
- **Contro**: respingente per non-programmatori. Muri di testo, troppo "linux reale". Manca aria. L'art direction è chiara ma il target è troppo niche.
- **Da prendere**: l'idea della boot sequence
- **Da evitare**: l'estetica terminale-realistica, il testo fitto

### Bitburner
- **Guardato per**: _da analizzare_

### Universal Paperclips
- **Guardato per**: _da analizzare_

### SHENZHEN I/O
- **Guardato per**: _da analizzare_

### Invisible Inc.
- **Guardato per**: _da analizzare_

### Inscryption
- **Guardato per**: _da analizzare_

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
