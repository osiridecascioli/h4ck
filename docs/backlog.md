# HACK_RIG — Backlog

> Idee future, feature non ancora implementabili, polish. Non per la sessione di sviluppo corrente.

---

## UX

- **Azioni: quadratini → numero arabo**: quando le azioni superano N (probabilmente 6-8), passare a "7/10" invece dei quadratini
- **Speed bonus**: rispondi prima che il timer scada per un moltiplicatore extra sul reward. Trade-off: rispondo subito per il bonus (rischio) o aspetto per essere sicuro (safe)?
- **Skip non disponibile a tier alti**: sistemi di sicurezza avanzati non ti lasciano disconnettere

## Animazioni

- **Animazione auto-hack**: a inizio giorno, mini animazione per ogni target auto-hackato (testo che scorre, breach completata, reward che appare). Dà peso visivo all'automazione.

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
- **Detection scaling**: la detection giornaliera potrebbe accelerare nei giorni avanzati (+2/giorno dal giorno 8?)
- **Bilanciamento difficoltà varianti**: 5 simboli (dns) percepiti come molto più difficili di 4. Compensare con più tempo, meno opzioni, o reward più alto.

## Infrastruttura

- **Salvataggio localStorage**: il gioco salva lo stato automaticamente tra i giorni
- **Demo Mode**: toggle nell'admin panel per playtest rapidi (~5 min). Reward x3, tier accelerati, upgrade sbloccati prima. Da implementare quando il gioco è completabile end-to-end.
- **Telemetria anonima**: a fine partita (game over o ending) inviare stats anonime (con consenso). Endpoint serverless. Dati: days_survived, total_earned, upgrades_bought, detection_at_end, hacks_success/failed/skipped, cause_of_end. Per capire quali build preferisce la gente e dove sbagliano.
