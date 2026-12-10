# HACK_RIG — Backlog

> Idee future, feature non ancora implementabili, polish. Non per la sessione di sviluppo corrente.

---

## UX

- **Azioni: quadratini → numero arabo**: quando le azioni superano N (probabilmente 6-8), passare a "7/10" invece dei quadratini
- **Speed bonus**: rispondi prima che il timer scada per un moltiplicatore extra sul reward. Trade-off: rispondo subito per il bonus (rischio) o aspetto per essere sicuro (safe)?
- **Skip non disponibile a tier alti**: sistemi di sicurezza avanzati non ti lasciano disconnettere
- **Splash screen / boot sequence**: animazione tipo "terminale che si accende" all'avvio. Maschera il caricamento di config, i18n, e qualsiasi altro asset. Stile: testo verde che scorre, progress bar ASCII, beep. Doppio scopo: flavour hacker + loading screen invisibile.

## Animazioni

- **Animazione auto-hack**: a inizio giorno, mini animazione per ogni target auto-hackato (testo che scorre, breach completata, reward che appare). Dà peso visivo all'automazione.

## Feedback Lorenzo (2026-12-10, v2)

- **Ticker più vicino al monitor**: la striscia news sembra separata dal laptop, tenerla più attaccata alla cornice
- **Cheat code nel newsfeed**: inserire codici segreti/easter egg nel ticker che il giocatore può attivare. Collegabile all'admin panel già esistente.

## Visivo

- **Grafico live hack/soldi**: grafico in tempo reale con andamento guadagni e hack completati
- **Ticker secondario**: pannello con "rumore di fondo" del mondo hacker. Hack globali, crypto finte, newsfeed generato. Pura atmosfera, non gameplay. Diventa canale narrativo quando arriva la trama.
- **Rig visivo**: il setup del giocatore cresce con gli upgrade comprati (1 monitor → muro di schermi). Puramente cosmetico.
  - 0 upgrade: 1 monitor piccolo, tastiera, scrivania vuota
  - 3-4: 2 monitor, qualche cavo
  - 7-8: 4 monitor, server rack piccolo, LED verdi
  - 10-12: 6 monitor, rack pieno, LED multicolore, cavi ovunque
  - 15+: Muro di schermi, 2 rack, LED che pulsano, effetto Matrix
- **Effetto scanline leggero** (opzionale)

## Audio

- Click tastiera meccanica su ogni azione
- Beep progressivo durante hack
- Suono soddisfacente su breach completata
- Fanfare crescente su combo (pitch sale col moltiplicatore)
- Suono errore discreto su detection

## Effetti visivi gameplay

- Numeri $ che volano verso il totale
- Screen shake su combo (intensità scala col moltiplicatore)
- Flash verde su breach
- Flash rosso su detection
- Particelle/cascata testo stile Matrix al crescere del rig

## Gameplay futuro

- **Sequence Memory** (Simon Says): nuovo tipo di minigame, sbloccabile via upgrade. Mostra sequenza, nasconde, riproduci. Scalabilità: lunghezza 3→7, simboli 4→6.
- **Naming realistico per tier avanzati**: i nomi generici (mail_server) evolvono in nomi di servizi reali (dovecot, nginx, bind) come progressione narrativa. All'inizio hackeri "mail_server", da esperto hackeri "dovecot".
- **Trama**: sessione futura dedicata. Framework pronto (target con nomi narrativi, messaggi tra un giorno e l'altro).
- ~~**Detection scaling**~~: IMPLEMENTATO — progressione accelerata (vedi playtest-feedback-02 punto 14)
- ~~**Bilanciamento difficoltà varianti**~~: IMPLEMENTATO — redesign varianti per tier (vedi playtest-feedback-01 punto 18)
- **Megacorp: soglia minima azioni**: "tutte le azioni" ma 1 o 7 è uguale. Serve soglia minima di entrata, oppure bonus per azioni extra. Da ragionare.
- **Megacorp: costo detection**: il finale dovrebbe dare una botta di detection, non solo costare azioni. Crea tensione e rende VPN/Proxy più importanti per il finale.
- **Più categorie upgrade**: con il ribilanciamento prezzi il giocatore compra ancora troppo. Servono forse più categorie per forzare scelte di build.

---

## Separazione in 2 giochi: CASUAL vs HACKER

Il gioco tira in due direzioni. Invece di un compromesso che scontenta tutti, separare in due esperienze distinte. Stessa grafica, stessa narrativa, codebase condivisa, 2 pagine itch separate con tag/descrizione diversi.

### Schema refactoring

```
h4ck/
├── shared/              # tutto il codice condiviso
│   ├── engine/          # game loop, canvas, rendering
│   ├── systems/         # pattern, combo, targets, upgrades (parametrizzati)
│   ├── ui/              # render modules, skill tree, HUD
│   ├── audio/           # suoni procedurali
│   └── assets/          # favicon, sprite, estetica
├── casual/
│   ├── index.html
│   └── config.js        # costanti modalità casual
├── hacker/
│   ├── index.html
│   └── config.js        # costanti modalità hacker
├── docs/
└── tools/
```

Ogni gioco importa da `shared/` e passa un oggetto config diverso. Il 95% del codice è condiviso.

### Casual: "HACK_RIG"

Tag itch: incremental, idle, clicker, hacker, casual
Pubblico: chi vuole numeri che salgono, progressione visiva, relax

- Niente detection crescente (o cresce lentissimo, puramente cosmetico)
- Pattern sempre visibile (no memoria, trovi quello uguale)
- Tutti gli upgrade acquistabili in una run
- Impossibile perdere, impossibile fallire un hack (errore = riprovi)
- Il piacere viene da: numeri che salgono, rig che cresce, unlock costanti
- Combo e auto-hack per la soddisfazione del "cascata di roba"
- Durata: 10-15 minuti di puro flow

**Debolezze**: rischia di essere dimenticabile dopo 1 partita. Nessuna rigiocabilità se non la trama. Senza tensione il giocatore potrebbe annoiarsi prima di finire.

**Mancanze rispetto al gioco attuale**: serve più "juice" (animazioni, suoni, numeri che volano, rig visivo) perché senza sfida il feedback visivo è l'unica fonte di dopamina.

### Hacker: "HACK_RIG: Breach Protocol"

Tag itch: puzzle, strategy, hacker, roguelite, tactical
Pubblico: chi vuole scelte tattiche, tensione, build diversity

- Detection sale nei giorni dispari, VPN obbligatoria
- Pattern a memoria con timer
- Budget limitato, devi scegliere la build (~36% degli upgrade)
- Puoi perdere (game over detection)
- Skip come scelta tattica (perdi azione ma salvi detection)
- Il piacere viene da: scelte tattiche, build diverse, "ce l'ho fatta"
- Report card finale incentiva a rigiocare per migliorare
- Durata: ~5 minuti (attuale), target futuro 15-20 minuti con più contenuto

**Debolezze**: la curva iniziale (giorni 1-3) è lenta perché tutorial implicito. Un giocatore impaziente potrebbe mollare prima che il gioco "parta". Il bilanciamento detection è delicato: troppo → frustrazione, troppo poco → non c'è tensione.

**Mancanze rispetto al gioco attuale**: serve il rating nella report card (A/B/C/D) per dare un obiettivo chiaro alla rigiocabilità. Serve almeno 1 tipo di minigame in più (Sequence Memory) per variare nelle run lunghe.

### Punti aperti

- **Trama**: va in entrambi? Solo in uno? La trama casual potrebbe essere più narrativa (messaggi tra i giorni), la trama hacker più emergente (le tue scelte influenzano la storia).
- **Sequence Memory**: solo hacker (come unlock), o anche casual (come varietà)?
- **Speed bonus** (rispondi in fretta = più soldi): ha senso nel casual? Nel casual potrebbe essere l'unica fonte di "sfida opzionale".
- **Telemetria**: stessi dati o diversi? Nel casual interessa la durata e dove mollano. Nell'hacker interessa la build e la causa di morte.
- **Naming dei target**: nel casual restano generici per sempre? Nell'hacker evolvono con i tier (mail_server → dovecot)?
- **Rig visivo**: identico in entrambi o il casual ha più stadi (è il reward principale)?
- **Quando separare**: DOPO il primo playtest. Il playtest si fa col gioco attuale (che è più hacker), poi si decide.

---

## Infrastruttura

- **Salvataggio localStorage**: il gioco salva lo stato automaticamente tra i giorni
- **Demo Mode**: toggle nell'admin panel per playtest rapidi (~5 min). Reward x3, tier accelerati, upgrade sbloccati prima. Da implementare quando il gioco è completabile end-to-end.
- **Telemetria anonima**: a fine partita (game over o ending) inviare stats anonime (con consenso). Endpoint serverless. Dati: days_survived, total_earned, upgrades_bought, detection_at_end, hacks_success/failed/skipped, cause_of_end. Per capire quali build preferisce la gente e dove sbagliano.
