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

### Exapunks
- **Guardato per**: altro Zachtronics, tema hacker, estetica zine anni '90
- **Pro**: l'incipit è interessante — un minigioco che non c'entra niente e ti dice "così morirai povero". Come hook narrativo funziona, anche se verboso.
- **Contro**: mattone. La finestra di codice occupa 1/12 dello schermo — programmazione anni '70 come esperienza. Gli overlay tip con trasparenza sono discutibili come leggibilità. Gioco che funziona per un target molto specifico (15-20 anni, nerd puri), non per un pubblico più ampio.
- **Da prendere**: l'idea dell'incipit/hook narrativo che rompe le aspettative. Un momento iniziale che non è il gameplay vero ma ti aggancia.
- **Da evitare**: tutto il resto. La densità visiva, la finestra microscopica, la curva di apprendimento che dà per scontato che ti piace programmare.

### SHENZHEN I/O
- **Guardato per**: UI densa ma leggibile, Zachtronics
- **Pro**: molto ordinato e chiaro nonostante tante informazioni. Ha elementi grafici veri e propri — esce dal "solo testo". Sembra un videogioco, non un progetto di un programmatore.
- **Contro**: gameplay complesso da capire al volo, narrativa via email prolissa.
- **Da prendere**: la direzione "elementi grafici oltre il testo". Pannelli, bordi, icone, layout strutturato. Il salto da "testo monospace su sfondo nero" a "interfaccia grafica con identità".
- **Da evitare**: la complessità visiva dei circuiti (non pertinente)

### Invisible Inc.
- **Guardato per**: feedback azioni, detection UI, comunicazione pericolo
- **Pro**: molto leggibile nonostante sia denso. Tooltip ottimi — spiegano senza tutorial esplicito. Alarm level ben comunicato visivamente, scala con i tier di minaccia. Avatar per le unità danno identità. Il turno degli avversari crea tensione (la DET fa da vice nel nostro caso). Selezione dei target come scelta tattica.
- **Contro**: 3D isometrico, gameplay molto distante (tattico a turni su griglia). Non direttamente applicabile al nostro loop.
- **Da prendere**: tooltip come sostituto del tutorial (noi non abbiamo tutorial esplicito, i tooltip spiegano). Leggibilità con molte info. Avatar/icone per i tipi di job. Detection che scala per tier di difficoltà (non +1 fisso per errore, ma +N per tier).
- **Da evitare**: la complessità tattica (non è il nostro genere)

### Idee emerse da Invisible Inc.

**Tooltip al posto del tutorial**: noi abbiamo il tutorial implicito (giorno 1-2 semplificato), ma mancano i tooltip che spieghino le meccaniche. "Cos'è la detection?", "Cosa fa il combo?". Backlog, da fare prima di itch.

**Detection per tier**: ora sbagliare un hack dà sempre +1 detection. Proposta: T1 = +1, T2 = +2, T3 = +3. Rende i tier alti più rischiosi e dà peso alla scelta. Va calibrato con la nuova crescita non lineare.

**Avatar/icone per tipo job**: mail, web, dns potrebbero avere un'icona visiva oltre al testo. Dà identità e leggibilità.

### Inscryption
- **Guardato per**: atmosfera con poco, transizioni, pacing
- **Giocato e finito.**
- **Pro**: atmosfera fuori scala, curatissima. Bilanciamento molto buono (build rotte esistono ma non obbligatorie e non garantite). Transizioni studiatissime. Passaggi narrativi dentro e fuori dal gioco di carte. Merita gli elogi.
- **Contro**: imparare 3 volte meccaniche simili-ma-diverse è una presa in giro (critica Yotobi, condivisa). Mazzo iper-performante nel mondo 1 che diventa inutile nel mondo 2 è frustrante.
- **Da prendere**: le transizioni curate (anche semplici, danno atmosfera). L'idea che il percorso ha una durata fissa — non puoi temporeggiare all'infinito.
- **Da evitare**: il reset delle meccaniche. Costringere a reimparare.

### Riflessioni da Inscryption

**Build rotte / combo**: in Inscryption le combo rotte sono divertenti perché non garantite (eventi random). In un incremental da 5 min e 12 giorni è difficile — non c'è spazio per buildarle. Però il senso di "ora distruggo tutto" (come Berry Bury Berry col risucchia-tutto) sarebbe bello averlo negli ultimi giorni. Forse gli upgrade stessi possono creare sinergie non ovvie? Da esplorare.

**Overbuilding vs pressione**: il giocatore vorrebbe grindare e over-levellare per poi distruggere tutto (placa le ansie), ma la detection accelerata non te lo permette. Tensione tra "voglio essere pronto" e "devo andare". Questo è buono per il tipo sfida, meno per il tipo casual. Altro dato per la decisione casual vs hacker.

**Durata fissa**: Inscryption non ti fa temporeggiare — il percorso è quei N scontri. Noi abbiamo la detection che fa da timer implicito. Da capire se basta o se serve un hard cap (max giorni).

### Midnight Protocol
- **Guardato per**: hacking game con palette alternativa al verde
- **Reazione: innamorato.**
- **Pro**: bianco usato al posto del verde è grandioso — più leggibile, più elegante, meno cliché. Sembra la versione bella di quello che stiamo facendo. Estetica terminale ma curata, non respingente.
- **Contro**: nessuno rilevante.
- **Da prendere**: il bianco come colore primario al posto del verde. L'estetica terminale che esce dal cliché senza smettere di essere hacker. La cura generale.
- **Da evitare**: nulla.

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
