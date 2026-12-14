# HACK_RIG — Note di Design

> Ragionamenti, dubbi, decisioni prese e perché. Non per la sessione di sviluppo.
> La v1 (memory + detection tattica) è archiviata al tag git `v1.0-pre-casual`. Queste note riguardano solo la v2.

---

## Dualità casual vs sfida

Il gioco tirava in due direzioni: incremental casual vs puzzle tattico. Il playtest v1 (4 tester, 2026-12-07) ha chiarito: memory troppo facile (quasi 0 errori), detection invisibile (4/4 indifferenza), "troppo facile" (3/4). Decisione presa: direzione casual. Vedi sezione dedicata sotto.

---

## Principi

- **1 nome = 1 funzione**: ogni categoria upgrade fa una sola cosa. CPU = tempo giorno, RAM = prerequisito software, ecc.
- **No over-engineering nel prototipo**: se non serve ora, va nel backlog.
- **No idle puro**: il gioco non progredisce da solo senza upgrade di automazione. L'automazione è il reward, non il default.
- **No prestigio**: una run, un ending. Se vuoi rigiocare, ricominci da zero.
- **Timer reale sul giorno**: il giorno dura N secondi reali. Il giocatore fa quanti hack riesce in quel tempo. Nessun timer sull'hack singolo.
- **Cadenza costante**: il giocatore compra sempre qualcosa ogni 1-2 giorni. Mai "devo grindare 10 giorni per il prossimo upgrade".
- **Build, non completismo**: non si può comprare tutto in una run. Il giocatore deve scegliere la sua build, creando rigiocabilità naturale.

---

## Tutorial implicito vs esplicito

Nessun tutorial testuale. Il giorno 1 ha un solo tipo di job (MAIL T1, 1 simbolo). Il giocatore impara perché non c'è altro da fare. L'accelerazione dopo giorno 3 crea il contrasto: "prima facevo un hack per volta, ora la macchina gira da sola".

---

## Naming dei target

Nomi generici per il prototipo (mail_server, web_server, dns_server). I nomi realistici (dovecot, nginx, bind) diventano progressione narrativa futura: all'inizio hackeri "mail_server", da esperto hackeri "dovecot". Per ora è backlog.

---

## DECISIONE: direzione incremental/casual (2026-12-08)

> ✅ Il gioco va nella direzione **incremental/casual**.

Il playtest v1 ha mostrato che il prototipo era già più casual che sfida. Il lavoro di polish fatto (ticker, splash, audio, icone) è il "juice" che serve a un incremental. Il mercato itch ha molti incrementali meccanicamente brutti — uno fatto bene si distingue.

Il gioco sfida resta un obiettivo futuro, forkabile dal tag `v1.0-pre-casual`.

---

## Da memory a rhythm-hack (2026-12-08)

Il memory non aveva senso per un incremental: 0 errori dai tester, nessuna sfida percepita, ripetitivo. Non è click puro (non piace), non è sfida (troppo facile), è frizione e basta.

Decisione: sostituire con rhythm-hack — simboli in sequenza, 4 tasti, reazione veloce. Il rhythm-hack scala con i tier (più simboli = più reward) e si automatizza con Decoder e Botnet. Dettagli implementativi nel design.md.

---

## Desktop come hub (2026-12-10)

Non esiste più una schermata "day-end" separata. Il desktop è lo stato di riposo: il giocatore ci torna dopo ogni giorno e decide quando ripartire. Questo dà tempo per esplorare, comprare upgrade, guardare il miner che gira.

Il "giorno" avanza quando il giocatore clicca hack — nessun avanzamento automatico. Dettagli implementativi nel design.md.

---

## Giorno a durata reale (2026-12-08)

Niente più azioni come risorsa. Il giorno dura 10 secondi reali (base, estendibile con CPU). Il giocatore fa quanti hack riesce. Niente ansia sul singolo simbolo, niente fallimento — la pressione viene dal voler fare più hack possibile prima di fine giorno. 13 giorni × 10s = ~130s di gameplay puro + transizioni = ~5 minuti totale.

---

## Job random con tier (2026-12-10)

I job vengono estratti random dal pool sbloccato. Il giocatore non sceglie quale fare — il job arriva e lo fai. Lo sblocco progressivo (MAIL → WEB → DNS) dà scoperta. L'automazione (Decoder) automatizza prima i job facili, poi quelli medi. Il giocatore fa a mano solo i job difficili per massimizzare i guadagni. Tabella job nel design.md.

---

## Upgrade system v2: decisioni architetturali (2026-12-11)

- **Decoder redesign (2026-12-14)**: il Decoder NON auto-completa più i simboli. Evidenzia i simboli sbagliati tra le 4 opzioni, così il giocatore preme più velocemente ma deve comunque premere. Progressione: v1 elimina 1 opzione sbagliata (ne restano 3), v2 elimina 2 (ne restano 2), v3 evidenzia il giusto direttamente (ne resta 1). Motivazione: il vecchio Decoder v3 (auto-complete) era indistinguibile dalla Botnet. Ora i ruoli sono chiari — Decoder = "forbici migliori" (aiuta il manuale), Botnet = "AutoClippers" (hackera senza te), Miner = "investment engine" (income da altro canale). Pattern ispirato a Universal Paperclips.
- **Hardware con naming realistico**: CPU e RAM hanno nomi di prodotti veri (i3-12100, DDR4 8GB). Dà flavour hacker e comunica la progressione meglio di "CPU v1/v2/v3".
- **Network come gate**: HTTP Exploit Kit e DNS Spoof Toolkit sbloccano nuovi tipi di job. Sono acquisti one-shot, non upgrade multi-livello.
- **Prerequisiti a catena**: RAM è prerequisito per il software (Decoder, Miner, Botnet). Crea un albero di dipendenze naturale senza forzare un ordine rigido.
- **Data centralizzata**: tutto in `src/v2/data/upgrades.js`. Un file, traducibile.

---

## Scaling visivo: laptop → server room (2026-12-08)

4 step di crescita visiva legati agli upgrade, non ai giorni. Ogni step è un salto netto nell'estetica del desktop. Scaling narrativo: da ragazzino col laptop a operazione seria. La server room è il tetto per la run da 5 minuti. Data center e oltre restano per run future più lunghe.

Trigger: CPU ≥ i5 + RAM ≥ 8GB → reboot sequence → desktop cambia. Altri trigger da definire per step 3 e 4.

---

## Durata run: ~5 minuti (da allungare in futuro)

~5 minuti è la durata reale con 13 giorni di gioco. Allungare la run richiede più contenuto: fasi diverse, meccaniche nuove, più varietà. Il target 15-20 min resta obiettivo futuro.

---

## Struttura a 4 fasi (2026-12-14)

> ✅ Decisione presa: 4 fasi visive = 4 fasi di gameplay. Gate tra fasi = acquisto hardware costoso (pattern: accumula → spendi tutto → il gioco cambia).

| Fase | Visivo | Gameplay | Gate per la fase successiva |
|------|--------|----------|----------------------------|
| 1. Laptop | Cameretta | Hack manuali, compri pezzi | Compri CPU+RAM → reboot → PC |
| 2. PC | Scrivania seria | Automazione, il PC lavora per te | Compri seconda macchina (upgrade costoso) |
| 3. Multi-PC | Stanza piena | Gestisci allocazione N macchine, MEGACORP breach | MEGACORP completata |
| 4. Server room | Rack, difese | Ti difendi dalla "polizia" (nome TBD) | Finale del gioco |

**Fase 2** non ha meccaniche nuove — ha bisogno di juice (feedback visivo dell'automazione, scala economica di dopamina). Le meccaniche esistono (Miner, Decoder, Botnet), manca vederle in azione.

**Fase 3** (dettaglio, 2026-12-14):
- **Apertura**: compri macchina #2 (gate da fase 2). Parti con 2 macchine.
- **Gameplay**: allochi macchine tra mining/hacking/scanning. Interfaccia +/- o click. Compri altre macchine (ogni successiva più costosa). Max 4-5 macchine (prima che "multi-PC" si sovrapponga alla server room).
- **Climax**: compri "MEGACORP ACCESS" — l'upgrade più costoso del gioco fino a quel punto. Non è un minigame, è un investimento. Il breach parte da solo (le macchine lo fanno per te — sei in fase 3, l'automazione è il gameplay).
- **Chiusura**: animazione breach (macchine che lavorano, log che scorrono, tensione) → breach completato → twist fase 4.
- Le macchine NON si bruciano col breach — servono in fase 4 per difendersi.

**Fase 4** è il twist post-megacorp: la "polizia" ti dà la caccia, devi difenderti. L'infrastruttura non è il premio, è il bunker. Detection diventa meccanica vera. **Parcheggiata** — si progetta dopo che le fasi 1-3 funzionano.

**Narrativa**: arriverà a gioco finito, sovrapposta alle meccaniche. Non blocca lo sviluppo delle fasi.

---

## Da ragionare

- **Detection**: solo flavour nelle fasi 1-3, meccanica vera in fase 4. Ma fase 4 è parcheggiata.
- **Fase 2 juice**: feedback visivo per Miner, Decoder, Botnet. Numeri che volano, finestre attive, scala economica.
- **Fase 3 visivo**: come si presenta la stanza con N macchine? Come si distingue dalla fase 2 e dalla 4?
- **Fase 3 shop**: la rig window cambia contenuto (nodi diversi, non solo upgrade PC singolo). Stessa grafica, struttura diversa.
- **Fase 3 allocazione**: interfaccia +/- per distribuire macchine. Quali task esattamente? Mining/hacking/scanning o altro?
- **Fase 3 scala economica**: quanto costa ogni macchina? Quanto costa MEGACORP ACCESS? Curva da definire.
- **Fase 4 "polizia"**: nome, meccanica difensiva, come si chiude il gioco. Parcheggiata.
- **Combo nella v2**: come funziona il combo col rhythm-hack e il timer reale?
- **Categorie upgrade mancanti**: servono nuove categorie per fasi 2-3?
