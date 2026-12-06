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
