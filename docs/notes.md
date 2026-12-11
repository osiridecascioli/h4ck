# HACK_RIG — Note di Design

> Ragionamenti, dubbi, decisioni prese e perché. Non per la sessione di sviluppo.

---

## Dualità casual vs sfida

Il gioco tira in due direzioni: incremental casual (numeri che salgono, impossibile perdere) vs puzzle tattico (detection, build, puoi perdere). Il compromesso rischia di scontentare entrambi i pubblici.

Possibile soluzione: 2 modalità (o 2 giochi su itch con shared codebase). Non separare prima del playtest: prima capire quale direzione piace.

---

## Principi

- **1 nome = 1 funzione**: ogni categoria upgrade fa una sola cosa. CPU = tempo, RAM = azioni, ecc. Chiarezza per il giocatore.
- **No over-engineering nel prototipo**: se non serve ora, va nel backlog. Non aggiungere complessità di UI e bilanciamento senza valore reale a questo stadio.
- **No idle puro**: il gioco non progredisce da solo (a parte auto-hack da Scripts). Il giocatore è sempre attivo.
- **No prestigio**: una run, un ending. Se vuoi rigiocare, ricominci da zero.
- **No timer reale sulle azioni**: il ritmo viene dal sistema a giorni, non da secondi/minuti. Il timer c'è solo per la memorizzazione del pattern.
- **Cadenza costante**: il giocatore compra sempre qualcosa ogni 1-2 giorni. Mai "devo grindare 10 giorni per il prossimo upgrade".
- **Build, non completismo**: non si può comprare tutto in una run. Il giocatore deve scegliere la sua build, creando rigiocabilità naturale.

---

## Detection crescente: dubbi

La detection +1/giorno è sperimentale. Pro: crea pressione reale e rende VPN/Proxy importanti. Contro: potrebbe togliere il piacere e forzare tutti a rushare VPN.

La simulazione (tools/simulate.py) mostra che con detection base 5 e +1/giorno, quasi tutte le build muoiono al giorno 5. Solo rush VPN+Proxy sopravvive. Questo è un problema: non c'è build diversity.

Possibili fix da testare:
- Detection +1 ogni 2 giorni
- Detection parte da 0 (non da 1 dopo giorno 1)
- Detection max base più alta (8-10)
- Periodo di grazia (detection non sale fino a giorno 3-4)

**Fix applicato**: periodo di grazia giorni 1-2 (detection non sale) + VPN disponibile dal giorno 6.

**Fix 2**: detection +1 ogni 2 giorni invece che ogni giorno. Ispirazione: heat in Blades in the Dark. La detection sale inevitabilmente, è il costo del mestiere (sei un criminale, la legge ti cerca), non una punizione per errori. Ma il ritmo ogni 2 giorni dà respiro e rende VPN importante ma non obbligatorio dal giorno 3.

Timeline detection senza upgrade: 0,0, 1, 1, 2, 2, 3, 3, 4, 4, 5(max) al giorno 13. VPN si sblocca al giorno 6, il giocatore ha tempo.

**Sblocco categorie**: 1 nuova categoria al giorno (dal giorno 2 al 9). Meno sovraccarico cognitivo, il giocatore esplora una novità per volta.

Decisione: implementare come da spec, testare, se non funziona rimuovere la crescita giornaliera e ribilanciare VPN/Proxy.

---

## Saltare livelli upgrade

Discussione: permettere di comprare CPU v3 senza avere CPU v2?

Argomento contro: rompe la curva economica, rende i tier intermedi inutili.
Argomento a favore: è una scelta tattica. Il giocatore rinuncia ai bonus intermedi per risparmiare. Il malus è naturale.

Decisione: sì, si possono saltare. Paghi solo il costo del livello target. Il bilanciamento viene dal fatto che non puoi comprare tutto (budget limitato per run), quindi ogni salto è un trade-off.

---

## Tutorial implicito vs esplicito

Nessun tutorial testuale. Il giorno 1 ha 1 azione, 2 target, 3 simboli. Il giocatore impara perché non c'è altro da fare. L'accelerazione esponenziale dopo giorno 3 crea il contrasto: "prima facevo 1 azione, ora ne faccio 7 con auto-hack e combo x4".

---

## Naming dei target

Discussione: nomi realistici (dovecot, nginx) vs generici (mail_server)?

I nomi realistici danno flavour hacker ma confondono: "dovecot è mail? Non lo so". I generici sono chiari.

Decisione: generici per il prototipo. I nomi realistici diventano progressione narrativa futura: all'inizio hackeri "mail_server", quando sei esperto hackeri "dovecot". Ma questo è backlog.

---

## Pattern: le opzioni sbagliate devono differire in posizioni casuali

Dal playtest (Lorenzo + osservazione propria): basta memorizzare i primi 3 simboli per dedurre il 4°. Se le opzioni sbagliate differiscono sempre negli ultimi simboli, il giocatore impara a ignorare il resto del pattern. Le differenze devono essere in posizioni **casuali e distribuite** — a volte il primo simbolo è diverso, a volte il terzo, a volte due simboli swappati al centro. Così il giocatore è costretto a memorizzare tutto.

Con Exploit v2 (rimuovi opzione sbagliata) il problema si amplifica: meno opzioni + posizione prevedibile = quasi impossibile sbagliare.

---

## Pool target: perché non spariscono

I target restano visibili tutto il giorno e cambiano stato (verde/grigio/rosso). Non spariscono per dare feedback visivo: il giocatore vede la sua giornata (quanti verdi, quanti rossi). Dà soddisfazione chiudere tutti verdi.

---

## Auto-hack visivo

Due opzioni considerate:
1. Animazione a inizio giorno (testo che scorre, breach, reward)
2. Target già verdi nel pool con icona script

Decisione: opzione 2 per ora (più semplice). Animazione nel backlog per il polish.

---

## Regola d'oro del bilanciamento

Il prossimo upgrade deve costare ~1-2 giorni di guadagno. Questo mantiene la cadenza "compro qualcosa ogni giorno" senza grind.

Con tier 1 avg $350 e combo, un giorno ideale (3 hack perfetti) = ~$2,250. Un giorno realistico = ~$1,200-1,500.

I costi nel design doc sono indicativi. Il bilanciamento reale verrà fatto con playtest e con il simulatore (tools/simulate.py).

**Regola del simulatore**: i parametri del simulatore (error rate, buy order, strategia) devono riflettere i dati reali dei rapportini di fine partita. Se il simulatore usa valori inventati, fa i conti suoi e le conclusioni sono sbagliate. Dopo ogni playtest: confrontare le build reali (dal report) con quelle simulate, e calibrare error rate e strategie di conseguenza. Il simulatore è utile solo se simula i giocatori veri, non giocatori immaginari.

---

## Simulazione post-playtest (2026-12-07): prezzi troppo bassi

Dati dal simulatore con le build reali dei 2 tester:

- **Lorenzo**: guadagna $145k, spende $89.6k → compra 21/21 upgrade (100%), $55k inutilizzati
- **Federico**: guadagna $158k, spende $89.6k → compra 21/21 upgrade (100%), $68k inutilizzati
- **LanT**: guadagna $169k, spende $89.6k → compra 21/21 upgrade (100%), $80k inutilizzati (3 errori, detection 10/17)

Tutti e 3 comprano TUTTO. Questo viola il principio "build, non completismo" — se compri tutto non c'è scelta, non c'è build, non c'è motivo di rigiocare.

Il budget giocatore (~$150-170k) è quasi il doppio del costo totale upgrade ($89.6k). I prezzi vanno alzati per arrivare a un target di ~60-70% upgrade comprabili per run.

**Ribilanciamento v1.75 (primo tentativo)**: totale da $89.6k a $167.6k. Con error rate del simulatore vecchio (5-25%) sembrava funzionare. Ma i dati reali mostrano error rate ~2-4% (quasi zero errori) → i giocatori guadagnano molto più di quanto il simulatore prevedeva → v1.75 non basta, tutti comprano ancora il 100%.

**Ribilanciamento v2.8 (applicato)**: totale $280k (3.1x v1). Error rate simulatore corretto a valori realistici (T1=4%, T2=3%, T3=2%). Simulatore: Lorenzo 62%, LanT 62%, Federico 76%. Centro del target 60-70%. Da verificare col prossimo playtest.

---

## Feedback playtest (2026-12-07) — 4 tester

### Pattern confermati (4/4)

- **Detection invisibile**: 4/4 rispondono "indifferenza" alla domanda sulla detection. Nessuno la percepisce come minaccia. Questo è il dato più solido.
- **Memory troppo facile**: Lorenzo 46✓ 0✗, Federico 32✓ 0✗, LanT 34✓ 3✗, Tester4 24✓ 0✗. Quasi nessun errore. Il memory non genera sfida.
- **Completismo** (primi 3, versione v1 prezzi): 3/3 comprano 100% upgrade. Tester4 (v1.75 prezzi) compra solo 45% — ma non per budget, per disinteresse ($122k di avanzo).
- **"Troppo facile"**: 3/4 lo dicono esplicitamente. Tester4 ha voluto abbandonare per noia ("troppo facile, ho avuto voglia di abbandonarlo"). L'unico momento positivo: il finale, "leggermente meno facile".

### L'hard spot: né incremental né gioco

Il gioco è bloccato tra due identità:
- **Non è un buon incremental**: mancano cose che si muovono da sole, scaling visivo, il senso di crescita esponenziale. Scripts arriva tardi. I numeri salgono ma non c'è il "rush" di un incremental vero.
- **Non è un buon gioco sfida**: 0 errori, detection ignorata, nessuna scelta tattica percepita. Il memory è troppo facile e ripetitivo per essere il core di un gioco.

Alzare i prezzi risolve il completismo ma non la noia. Il Tester4 lo dimostra: ha $122k di avanzo, ha comprato solo il 45%, e voleva mollare. Il problema non è economico — è che il gioco non è abbastanza interessante da voler continuare.

### Feedback Lorenzo

### "Per 12 turni ho fatto la stessa cosa"

Percepisce il loop come ripetitivo: clicca job → memorizza → scegli → prossimo, sempre uguale. Si chiede a posteriori se avrebbe dovuto fare i job al contrario per il combo — segno che il sistema combo non ha comunicato la sua strategia durante il gioco.

**Da verificare**: altri tester sentono la stessa ripetitività? O è specifico di chi compra tutto e rimuove la sfida?

### "La scelta dei lavori ha una sola discriminante: i soldi"

Dentro lo stesso tier, i job sono interscambiabili. Le varianti (mail/web/dns) hanno meccaniche diverse ma Lorenzo non ha percepito una ragione per sceglierne una piuttosto che un'altra.

**Da verificare**: è un problema di comunicazione (le differenze ci sono ma non si vedono) o di design (le differenze sono troppo piccole)?

### "Avevo tutti gli upgrade e una sola scelta corretta"

Con Exploit v1+v2 + poche opzioni, il puzzle scompare. Il ribilanciamento prezzi (v1.75) rende improbabile comprare tutto, ma il problema di design resta se un giocatore investe in Exploit.

**Da verificare col playtest v1.75**: col budget più stretto, i tester investono ancora in entrambi gli Exploit? Se sì, serve un cap minimo (Exploit non riduce mai sotto 2 scelte).

### "Questa è la demo della Fase 1" + struttura a fasi

Lorenzo suggerisce una struttura a 3 fasi:
- **Fase 1** (attuale): prendi lavoretti in giro, impari le meccaniche, cresci
- **Fase 2**: sei diventato qualcuno di importante, cambiano le regole
- **Fase 3**: affronti la Megacorporazione — **bivio narrativo**: la hackeri (finale attuale) OPPURE ti ci fai assumere per proteggerla da quelli come te della fase 2

L'idea del bivio è interessante — trasforma il finale da "boss fight unico" a "scelta morale con ending diversi". Il giocatore che ha rushato VPN/Proxy (safety) potrebbe naturalmente tendere verso "proteggi la megacorp" (mentalità difensiva), quello che ha rushato Overclock/Exploit verso "distruggila" (mentalità offensiva). La build influenza la narrativa.

Collegamento all'analisi Inscryption: "il gioco si trasforma sotto di te".

**Da verificare**: questo è desiderio di profondità (il gioco piace e ne vuole di più) o noia (il gioco non regge e serve salvataggio)? Risposta diversa → azione diversa.

Lorenzo riassume anche i suoi due punti principali:
1. **Maggiori motivi di scelta tra i lavori** — ricompensa, tipo di minigioco, etc. (conferma "una sola discriminante, i soldi")
2. **Divisione in fasi** — la struttura attuale è solo fase 1

### Feedback LanT

Profilo casual ("in Dispatch ho disabilitato i minigame perché mi stressa la barra del tempo"). Nonostante questo, è rimasto fino alla fine.

- **"Troppo generoso"**: conferma il pattern completismo/facilità.
- **"Non ho sentito il fiato della detection"**: conferma detection invisibile.
- **"Non c'ho fatto caso: sale col tempo o con gli errori?"**: la meccanica di detection non è comunicata. Il giocatore non capisce le regole della minaccia principale.
- **Momento best: "Job automatici"**: Scripts è l'upgrade più soddisfacente per il casual. L'automazione piace — conferma l'insight Universal Paperclips.
- **Momento peggiore: giorni 2-4**: "prima di capire la meccanica". L'onboarding implicito funziona (impara giocando) ma i primi turni sono percepiti come lenti/confusi.

### Feedback Federico

Profilo sfida ("giochi dove devi pensare e puoi perdere").

- **Momento peggiore: giorni 2-4**: "non mi sembrava incrementasse". Stessa finestra di LanT — i primi giorni sono piatti per tutti.
- **Detection: "indifferenza"**. Un giocatore che preferisce la sfida e non sente pressione dalla detection = la detection non funziona.
- **Momento best: "quando ho comprato tutti gli upgrade"**. Il completismo è il momento più soddisfacente — questo è un problema perché è l'opposto del principio "build, non completismo". Se il momento best è comprare tutto, togliere quella possibilità potrebbe ridurre la soddisfazione. Va gestito: servono momenti soddisfacenti alternativi (combo esplosivo? breach T3? finale?).

### Feedback Tester4

Profilo casual ("numeri che salgono"). Versione v1.75 prezzi + detection per tier.

- **Momento peggiore: giorni 5-10**: "il gioco sembrava troppo facile, ho avuto voglia di abbandonarlo". Primo tester che dice esplicitamente di aver voluto mollare.
- **Detection: "indifferenza"**. 4/4 confermato.
- **Momento best: "il duello finale, leggermente meno facile"**. L'unica parte che ha generato un minimo di engagement è il finale — l'unica dove la difficoltà sale.
- **Upgrade: 11/21 (45%), $75.4k spesi, $122k avanzo**. Non ha comprato tutto non per budget ma per disinteresse. Ha saltato livelli (Script v2 prima di v1, Exploit v2 senza v1). Non ha comprato Overclock, Proxy, Scanner v2/v3 — non ne vedeva il valore.
- **0 errori su 24 hack**. Memory triviale anche senza Exploit v1.

---

## Durata run: ~5 minuti (da allungare in futuro)

La durata attuale è ~5 minuti per run. L'obiettivo originale era 10-20 minuti ma il contenuto non lo giustifica — 12-15 giorni di gioco con una sola meccanica (memory) si esauriscono in 5 minuti. Allungare la run richiede più contenuto: fasi diverse (vedi proposta Lorenzo), meccaniche nuove per T2/T3, più varietà di minigame. Per ora ~5 min è la durata reale e la comunichiamo così. Il target 15-20 min resta obiettivo futuro, collegato alla decisione casual vs sfida e alla struttura a fasi.

---

## DECISIONE PRESA: direzione incremental/casual (2026-12-08)

> ✅ Decisione presa. Il gioco va nella direzione **incremental/casual (Opzione A)**.

### L'evidenza

4/4 tester: memory troppo facile, detection invisibile, gioco percepito come troppo facile. 1 tester voleva abbandonare per noia. Il memory da solo non regge il gioco — questo è vero indipendentemente dalla direzione scelta.

Il ribilanciamento prezzi (v2.8) risolve il completismo ma non la noia. Tester4 lo dimostra: aveva budget, non ha comprato, voleva mollare.

### La domanda

Quale gioco stiamo facendo?

**Opzione A — Incremental vero (casual-first)**
Il piacere è nei numeri che salgono, nell'automazione, nel vedere la macchina girare. Il memory diventa un dettaglio (facile, veloce, si automatizza presto). La detection è un flavour, non una minaccia reale. Servono: più automazione prima, più cose che si muovono, scaling visivo, il "rush" degli incremental.

**Opzione B — Gioco con sfida (challenge-first)**
Il piacere è nel rischio, nella scelta tattica, nel "ce l'ho fatta per un pelo". Il memory viene sostituito/affiancato da meccaniche con error rate reale (10-20%). La detection è una minaccia vera. Servono: minigame diversi per tier, scelte tattiche nei job, possibilità reale di morire.

**Opzione C — Ibrido a fasi (proposta Lorenzo)**
Fase 1 casual (impari, cresci, facile), Fase 2 cambia le regole (nuove meccaniche, più sfida), Fase 3 finale con bivio. Richiede più contenuto ma potrebbe soddisfare entrambi i profili.

### Decisione e ragionamento

**Scelta: Opzione A — Incremental vero (casual-first).**

Motivazioni:
- Il prototipo è già più vicino al casual (memory troppo facile = perfetto per un incremental)
- Il lavoro di polish fatto (ticker, splash, audio, icone) è esattamente il "juice" che serve a un incremental
- Il mercato itch ha molti incrementali meccanicamente brutti — uno fatto bene si distingue
- L'ibrido (C) è scartato: rischia gli stessi problemi attuali (né carne né pesce)
- Il gioco sfida (B) resta un obiettivo futuro, forkabile dal tag `v1.0-pre-casual` quando ci sarà energia e una base solida

**Opzione B non è cancellata** — il codice attuale è taggato `v1.0-pre-casual` come punto di fork. Quando si vorrà fare il gioco sfida, si parte da lì.

### Cosa è certo indipendentemente dalla scelta

- Il memory da solo non basta. Va cambiato, affiancato o reso opzionale.
- La detection va o comunicata molto meglio o ripensata come meccanica.
- I primi 3-4 giorni sono piatti per tutti — l'onboarding è troppo lento.
- Il finale funziona — è l'unica parte che genera engagement positivo.

### Prossimi passi (direzione casual)

- Più automazione prima (Scripts arriva troppo tardi)
- Più cose che si muovono da sole — il "rush" degli incremental
- Scaling visivo (rig che cresce, numeri che volano, feedback costante)
- Detection come flavour, non come minaccia
- Memory facile/veloce, si automatizza presto

---

## Meccanica core: da memory a rhythm-hack (2026-12-08)

> 🔧 Decisioni prese, implementazione da iniziare.

### Il problema col memory

Il memory non ha senso per un incremental: 0 errori dai tester, nessuna sfida percepita, ripetitivo. Non è click puro (non piace), non è sfida (troppo facile), è frizione e basta.

### Proposta: rhythm-hack

Meccanica tipo rhythm game semplificata. 4 simboli fissi: ★ ■ ● ▲, mappati su 4 tasti (WASD o frecce) o 4 bottoni cliccabili.

Compare un simbolo sopra → premi il tasto corrispondente → prossimo simbolo. Veloce, reattivo, micro-skill (reazione, non memorizzazione).

**Progressione:**
- Giorno 1: 1 simbolo per hack. Facilissimo, impari i tasti.
- Giorno 2: 2 simboli in sequenza.
- Giorno 3: 3 simboli, un po' più veloce.
- Giorno 4+: automazione entra, il giocatore non deve più farlo a mano (o lo fa in parallelo).

### Struttura giorno mantenuta

I giorni restano — servono per:
- Pacing (respiro tra le azioni)
- Report fine giorno (soddisfazione)
- Spazio per la trama futura (messaggi tra un giorno e l'altro)

### Job: target con progressione di difficoltà (DECISO)

I job restano come target con nomi e ricompense. Il tipo di job determina la difficoltà del rhythm-hack:

- **Mail server**: sequenze corte e lente. Server vecchi, sicurezza scarsa. Pochi soldi. Sbloccato dal giorno 1.
- **Web server**: sequenze medie, ritmo regolare. Più soldi. Sbloccato dal giorno 3-4.
- **DNS server**: sequenze lunghe e veloci. Infrastruttura critica, meglio protetta. Tanti soldi. Sbloccato dal giorno 5+.

Lo sblocco progressivo dà scoperta (tipo Universal Paperclips). L'automazione automatizza prima i mail (facili), poi i web. Il giocatore fa a mano solo i dns per massimizzare i guadagni.

### Scaling visivo: laptop → server room (DECISO)

4 step di crescita visiva, ognuno un salto netto:

1. **Laptop** (giorno 1-3): tu da solo nella cameretta. Rhythm-hack manuale.
2. **PC** (giorno 4-6): ti sei comprato un computer serio. Primi script automatici.
3. **PC multipli** (giorno 7-9): una scrivania piena di macchine. Automazione forte.
4. **Server room** (giorno 10-13): luci, ventole, cavi. Tutto gira da solo. Finale.

Scaling narrativo: da ragazzino col laptop a operazione seria. La server room è il tetto per la run da 5 minuti. Data center e oltre restano per run future più lunghe.

### Ticker/newsfeed

Già implementato, reagisce ai job. Resta com'è — funziona sia col memory che col rhythm-hack. I template per tipo (mail/web/dns) sono già lì.

### Tempo: giorno a durata reale (DECISO)

Niente più azioni come risorsa. Il giorno dura **10 secondi reali** (base). Il giocatore fa quanti hack riesce in quel tempo. Nessun timer sull'hack singolo — premi quando vuoi, ma il giorno finisce.

- Niente ansia sul singolo simbolo, niente fallimento
- La pressione viene dal voler fare più hack possibile prima di fine giorno
- Upgrade "tempo" (ex-CPU) allunga la durata del giorno
- 13 giorni × 10 secondi = ~130 secondi di gameplay puro + report/transizioni = ~5 minuti totale

### Desktop come hub (DECISO, 2026-12-10)

Non esiste più una schermata "day-end". Il desktop è l'hub:
- Splash (Enter/click → init audio + boot beep) → desktop → click hack → gameplay → timer scade → desktop
- Il "giorno" avanza quando il giocatore clicca hack
- Il giocatore decide quando ripartire (tempo per guardare, comprare, esplorare)
- Icone placeholder sul desktop (cestino, note, music, settings) per dare vita
- Finestre trascinabili con X chiudibile
- exploit_runner: esiste solo durante l'hack, si apre/chiude con hack_session
- activity_log: si apre col primo hack, resta aperta, rispetta la chiusura utente

### Job random con tier (DECISO, 2026-12-10)

I job vengono estratti random dal pool sbloccato. Il giocatore non sceglie.

| Job | Simboli | Reward |
|-----|---------|--------|
| MAIL T1 | 1 | $50 |
| MAIL T2 | 2 | $200 |
| WEB 2-sym | 2 | $350 |
| WEB 3-sym | 3 | $600 |
| DNS 3-sym | 3 | $700 |
| DNS 4-sym | 4 | $1,000 |

Pool iniziale: {MAIL T1}. MAIL T2 si aggiunge al giorno 2. WEB e DNS si sbloccano comprando "access" nello shop.

### Upgrade system v2 (AGGIORNATO, 2026-12-11)

8 categorie, ~20 upgrade. Macro eliminato, fuso in Decoder.

**Hardware (naming realistico, prezzi plausibili):**
- CPU (i3-12100→i5-13600K→i9-14900K): +tempo giorno. ~$150/$500/$1,200
- RAM (8GB DDR4→16GB DDR5→64GB DDR5): prerequisito per software. ~$100/$300/$800

**Network:**
- HTTP Exploit Kit (~$1,200): sblocca web jobs
- DNS Spoof Toolkit (~$3,000): sblocca dns jobs

**Software:**
- Decoder v1-v3: toglie simboli dalla sequenza PRIMA del gameplay. v1=-1, v2=-2, v3=-3. Se simboli rimasti=0, job auto-completato. Req: RAM 8/16/64GB
- Cryptominer v1-v3: passive income sul desktop ($/s). Req: RAM 16GB
- Botnet v1: full auto-hack. Req: RAM 64GB
- VPN v1-v2: reward bonus +20%/+40%
- Overclock v1-v2: velocizza automazione

**Visual trigger (non acquisto separato):**
- CPU ≥ i5 + RAM ≥ 8GB → mini reboot sequence → desktop cambia da laptop a PC

**Upgrade data centralizzata**: tutto in `src/v2/data/upgrades.js` — nome, icona, costo, desc, tooltip, prerequisiti, effetti. Un solo file, traducibile.

**Shop progressive disclosure (aggiornato 2026-12-11):**
- Giorno 2: CPU, RAM (il giocatore scopre lo shop)
- Giorno 3: HTTP Exploit Kit (sblocca web jobs)
- Giorno 4: VPN, DNS Spoof (tutti i day-gated visibili)
- Decoder, Cryptominer, Overclock, Botnet: solo prerequisiti, nessun day gate

**Rig layout a colonne (aggiornato 2026-12-11):**
Layout dinamico per colonne (CPU | RAM | Decoder | Miner+Botnet | Network | VPN | OC). Le colonne vuote (nodi non ancora sbloccati) vengono compattate — niente buchi. I nodi si impilano verticalmente dentro ogni colonna.

**Decoder visual (opzione C scelta, A/B fallback):**
- Auto-complete: simboli appaiono e si risolvono da soli (verde in sequenza, ~150ms/simbolo)
- Parziale: simboli risolti mostrati come ✓ verde, il resto lo fa il giocatore

**Palette colori v2:**
- Verde #00ff41: solo soldi/guadagni
- Cyan #00e5ff: UI, titoli finestra, HUD info, hover
- Rosso #ff4444: errori, troppo caro
- Giallo #ffaa00: spese/acquisti, breaking news
- Verde scuro #2a7a2a: owned (conquista)
- Bianco #e0e0e0: testo normale

### Da ragionare

- Detection: solo flavour nel ticker? O meccanica leggera?
- Finale: cosa succede al giorno 13?
- PC multipli e Server room: trigger visivi e meccanici
- Upgrade mancante: servono nuove categorie per compensare Macro rimosso?
