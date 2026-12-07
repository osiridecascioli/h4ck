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
- **Guardato per**: HUD hacker, layout info-dense, incrocio incremental + hacker
- **Pro**: la schermata acquisto upgrade è sorprendentemente pulita — lista verticale, sfondo scuro, righe ben spaziate, bottone "Buy" a sinistra, costo a destra, stato chiaro (comprabile verde / locked rosso). Buon riferimento per la nostra RIG.
- **Contro**: peggio di Hacknet. Schermata iniziale è un minestrone di info. Sembra un tutorial di programmazione, non un videogioco. Zero rispetto per l'utenza non-tech.
- **Da prendere**: il layout lista upgrade (righe orizzontali, aria tra le righe, stato colore-coded)
- **Da evitare**: tutto il resto. L'overload informativo, l'estetica "tool per nerd"

### Universal Paperclips
- **Guardato per**: minimalismo che funziona, pacing, progressive disclosure
- **Capolavoro riconosciuto.**
- **Pro — estetica**: sfondo bianco (meglio per gli occhi, controintuitivo ma vero). Clean all'inizio, cresce organicamente. Blocchi separati con titoli chiari (Business, Manufacturing, Computational Resources, Projects, Investment).
- **Pro — pacing**: automazioni dopo pochissimi minuti. Elementi in movimento presto (soldi che crescono, clip che si producono). L'azione è sempre "1 click" ma l'output cambia. Sensazione di scaling costante.
- **Pro — struttura**: progressive disclosure perfetto. Parti con quasi nulla, ogni nuovo blocco è una scoperta.
- **Pro — meta**: pensi di fare graffette, poi stai facendo quantum computing. Il gioco si trasforma sotto di te. (Non per HACK_RIG ora, ma come ispirazione futura.)
- **Contro**: nessuno rilevante per noi.
- **Da prendere**: partenza clean, blocchi separati, automazioni presto, elementi in movimento, progressive disclosure aggressivo
- **Da evitare**: nulla

### Note emerse da Universal Paperclips

**Sfondo chiaro vs scuro**: il nero su sfondo scuro è una scelta estetica (tema hacker) ma non ergonomica. Le scritte piccole nella nostra UI sono già un problema. Valutare: o sfondo più chiaro, o contrasto molto più forte, o font più grandi. Da decidere.

**Automazioni — troppo poche, troppo tardi**: HACK_RIG ha 1 sola automazione (Scripts) e arriva al giorno 4. Universal Paperclips ti dà la prima automazione dopo pochi minuti. Questo è un punto di design urgente da affrontare dopo il playtest — servono più cose che si muovono da sole prima. Ragionamento dedicato da fare.

**Fullscreen**: il gioco su MacBook occupa una parte piccola del browser. Da capire se e come andare fullscreen o almeno usare più spazio.

### SHENZHEN I/O
- **Guardato per**: UI densa ma leggibile, Zachtronics
- **Pro**: molto ordinato e chiaro nonostante tante informazioni. Ha elementi grafici veri e propri — esce dal "solo testo". Sembra un videogioco, non un progetto di un programmatore.
- **Contro**: gameplay complesso da capire al volo, narrativa via email prolissa.
- **Da prendere**: la direzione "elementi grafici oltre il testo". Pannelli, bordi, icone, layout strutturato. Il salto da "testo monospace su sfondo nero" a "interfaccia grafica con identità".
- **Da evitare**: la complessità visiva dei circuiti (non pertinente)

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
