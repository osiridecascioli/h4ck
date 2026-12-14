# HACK_RIG v2 — Backlog

> Idee future, feature non ancora implementabili, polish. Non per la sessione di sviluppo corrente.

---

## Animazioni

- **Animazione auto-hack**: quando Decoder o Botnet completano un job automaticamente, mini animazione (simboli che si risolvono in sequenza, reward che appare). Dà peso visivo all'automazione.

## Feedback Lorenzo (2026-12-10, v2)

- **Ticker più vicino al monitor**: la striscia news sembra separata dal laptop, tenerla più attaccata alla cornice
- **Cheat code nel newsfeed**: inserire codici segreti/easter egg nel ticker che il giocatore può attivare. Collegabile all'admin panel già esistente.
- **Calendario → giorno in taskbar**: il widget calendario diventa "DAY 7" (o simile) nell'angolo destro della taskbar, come l'orologio di Windows. Il calendario come finestra separata sparisce. Risolve anche il problema di z-order taskbar/calendario.
- **Exploit runner: minimize sì, X no**: l'exploit runner si può minimizzare ma non chiudere. Si chiude da solo quando l'hack finisce. Aggiungere minimize, togliere X.
- **Splash/reboot PC: bug pausa**: la transizione laptop→PC sembra andare sempre in pausa. Possibile conflitto con la funzionalità di pausa durante la splash. Verificare che il reboot finisca correttamente e il gioco riprenda. Inoltre: rendere coerenti i testi delle 2 splash (boot iniziale e reboot PC).
- **Icone settings/trash si spostano dopo reboot**: le icone in basso (settings, trash) sono posizionate con px dall'alto, quindi quando il desktop cambia da laptop a PC appaiono in posizioni diverse (più in alto). Usare posizionamento dal basso.
- **Taskbar copre wallet/icone**: la taskbar si sovrappone al wallet in basso e alle icone settings/trash. Riorganizzare z-order o posizionamento.
- **Icone job: dimensioni inconsistenti**: la letterina di mail è molto più piccola del mappamondo di web. Uniformare le dimensioni o scegliere emoji/icone più omogenee.
- **Ticker saturo di giallo**: con hint on e 15+ hack al giorno 1, il newsfeed diventa tutto giallo (breaking news). Tarare: forse non ogni hack genera una breaking news, o il ticker mescola news di colore diverso, o la frequenza cala col combo.

## Visivo

- **Grafico live hack/soldi**: grafico in tempo reale con andamento guadagni e hack completati
- **Ticker secondario**: pannello con "rumore di fondo" del mondo hacker. Hack globali, crypto finte, newsfeed generato. Pura atmosfera, non gameplay. Diventa canale narrativo quando arriva la trama.
- **Rig visivo — dettagli extra**: il design v2 definisce 4 step (laptop → PC → multi-PC → server room). Qui i dettagli cosmetici per step futuri:
  - 0 upgrade: 1 monitor piccolo, tastiera, scrivania vuota
  - 3-4: 2 monitor, qualche cavo
  - 7-8: 4 monitor, server rack piccolo, LED verdi
  - 10-12: 6 monitor, rack pieno, LED multicolore, cavi ovunque
  - 15+: Muro di schermi, 2 rack, LED che pulsano, effetto Matrix
- **Effetto scanline leggero** (opzionale)
- **Lucine router**: LED lampeggianti stile router reale, visibili sul desktop. Attività di rete = lucine che lampeggiano. Dettaglio atmosferico fondamentale.
- **Shop day 2: ordine/costi da ritarare**: appaiono RAM 8GB e CPU i5. CPU è fuori costo, RAM non fa niente di utile da sola. Il primo acquisto dovrebbe sentirsi utile immediatamente. Forse RAM sblocca Decoder v1 che appare subito? O i costi vanno ribilanciati? O l'ordine di apparizione cambia?
- **Finestre spostabili (drag)**: le finestre del desktop dovrebbero essere trascinabili dalla title bar. Non urgente, utile per il polish.
- **Reboot PC: anticipare al giocatore**: il reboot (CPU+RAM → transizione laptop→PC) sorprende l'utente, non se lo aspetta. Serve un segnale prima: tooltip che dice "sblocca il PC", preview nel nodo upgrade, o messaggio dopo l'acquisto del primo pezzo ("manca solo la RAM per il nuovo PC").

## Audio

- Click tastiera meccanica su ogni azione
- Beep progressivo durante rhythm-hack (pitch sale coi simboli completati)
- Suono soddisfacente su hack completato
- Fanfare crescente su combo (pitch sale col moltiplicatore)
- Suono errore discreto su simbolo sbagliato

## Effetti visivi gameplay

- Numeri $ che volano verso il totale
- Screen shake su combo (intensità scala col moltiplicatore)
- Flash verde su hack completato
- Particelle/cascata testo stile Matrix al crescere del rig

## Gameplay futuro

- **Sequence Memory** (Simon Says): nuovo tipo di minigame aggiuntivo al rhythm-hack, sbloccabile via upgrade. Mostra sequenza, nasconde, riproduci. Scalabilità: lunghezza 3→7, simboli 4→6.
- **Naming realistico per tier avanzati**: i nomi generici (mail_server) evolvono in nomi di servizi reali (dovecot, nginx, bind) come progressione narrativa. All'inizio hackeri "mail_server", da esperto hackeri "dovecot".
- **Trama**: sessione futura dedicata. Framework pronto (messaggi tra un giorno e l'altro sul desktop).
- **Più categorie upgrade**: servono forse più categorie per forzare scelte di build e dare più varietà.
- **Detection**: meccanica leggera (flavour nel ticker? Barra cosmetica? Conseguenze soft?) oppure puramente estetica. Da decidere in sessione di design dedicata.
- **Finale v2**: cosa succede al giorno 13? Il finale va ripensato per il rhythm-hack. Opzioni: hack multi-round con sequenze lunghe, boss con meccanica unica, timer ridotto. Da definire.
- **Finale: soglia minima**: il finale deve avere un costo di ingresso significativo (non basta 1 giorno qualsiasi). Soglia minima di upgrade posseduti, o di guadagno giornaliero, o giorno minimo.

---

## Infrastruttura

- **Salvataggio localStorage**: il gioco salva lo stato automaticamente tra i giorni
- **Demo Mode**: toggle nell'admin panel per playtest rapidi (~5 min). Reward x3, tier accelerati, upgrade sbloccati prima. Da implementare quando il gioco è completabile end-to-end.
- **Telemetria anonima**: a fine partita inviare stats anonime (con consenso). Endpoint serverless. Dati: days_played, total_earned, upgrades_bought, hacks_completed, cause_of_end. Per capire dove i giocatori mollano e quali upgrade preferiscono.
