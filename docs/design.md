# HACK_RIG — Game Design Document

> Incrementale 2D browser-based a tema hacker.
> Una run, 10-20 minuti, zero grinding.

---

## 1. Concept

Sei un hacker alle prime armi. Parti con un PC scrauso e hackeri account email.
Fai soldi, potenzi il rig, sblocchi target sempre più grossi.
Finisci con un muro di schermi e un hack epico contro una mega-corporation.

**Genere**: Incremental / clicker ibrido con minigame attivo
**Piattaforma**: Browser (Canvas 2D + vanilla JS)
**Durata**: 10-20 minuti, una sola run, niente prestigio/NG+

---

## 2. Core Loop

```
┌─────────────────────────────────────────────────┐
│                                                   │
│   Scegli target → Minigame (pattern matching)     │
│        ↑              ↓                           │
│        │         Reward ($) + combo bonus          │
│        │              ↓                           │
│        └──── Spendi $ in skill tree ←─────────┘   │
│                                                   │
└─────────────────────────────────────────────────┘
```

Il giocatore ripete questo loop per tutta la partita. Ogni iterazione dura pochi secondi.
La soddisfazione viene da: pattern risolto → soldi → upgrade → target più grossi → più soldi.

---

## 3. Minigame: Hacking

### Fase 1 — Pattern Matching con Memoria (MVP)

Il gioco mostra un **pattern chiave** (sequenza di simboli) per alcuni secondi, poi lo nasconde. Il giocatore deve scegliere l'opzione identica a memoria.

```
  HACK: mail_server_04

  Key:  [◆ ▲ ● ◆]    ← visibile per 2-3 secondi, poi scompare

  A) [◆ ▲ ■ ◆]
  B) [◆ ▲ ● ◆]  ← corretto
  C) [◆ ● ▲ ◆]
```

**Scalabilità della difficoltà:**
- Simboli nel pattern: 4 (base) → 6+ (hard)
- Opzioni: 3 (base) → 4-5 (hard)
- Tempo di visualizzazione: 3s (base) → più lungo per pattern complessi (tier alti)
- Somiglianza tra opzioni: media (base) → altissima (hard, 1 simbolo diverso)
- **Futuro (tier alti):** pattern troppo complessi per pochi secondi → il pattern resta visibile ma le opzioni sono estremamente simili (mix approccio A/B)

### Fase 2 — Sequence Memory (unlock via skill tree)

Stile Simon Says. Il gioco mostra una sequenza, poi la nasconde. Il giocatore la riproduce.

```
  HACK: corp_db_01

  Watch:  [◆] [▲] [◆] [●]  (mostrati uno alla volta)

  Now:    [●] [◆] [▲] [■]   (clicca nell'ordine giusto)
```

**Scalabilità**: lunghezza sequenza 3→7, numero di simboli disponibili 4→6.

### Regole comuni

- **Zero timer**. Nessuna pressione temporale sull'azione.
- Errore → detection sale (vedi sezione Risk/Reward).
- Pattern matching disponibile da subito; sequence memory si sblocca come upgrade.

---

## 4. Risk / Reward

Ogni target ha un **livello di detection** che parte da 0.

| Esito | Azione | Reward | Combo | Detection |
|-------|--------|--------|-------|-----------|
| Corretto | Consumata | Sì + combo bonus | +1 | Invariata |
| Skip | Consumata | $0 | Reset | Invariata |
| Sbagliato | Consumata | $0 | Reset | +1 |
| Detection al massimo | -- | Hack fallito | Reset | -- |

**Tre scelte tattiche:**
- Sicuro della risposta → rispondi, prendi reward e combo
- Insicuro → skippa, perdi azione e combo ma salvi la detection
- Rischi → se sbagli perdi tutto + detection sale

**Detection persistente:**
- Detection max: **5** (base, aumentabile con VPN)
- Detection **NON si resetta** tra i giorni
- A fine giorno: detection +1 automatico (la polizia ti cerca)
- Hack sbagliato: detection +1 come prima
- Proxy v1 ferma la crescita giornaliera, Proxy v2 la inverte (-1/giorno)
- **Game over** se detection raggiunge il max senza modo di ridurla

> **Nota**: la detection crescente è sperimentale. Se i playtest mostrano che mette troppa pressione e toglie il piacere, rimuoverla e ribilanciare VPN/Proxy.

**Nota futura:** a tier alti lo skip non sarà disponibile (sistemi di sicurezza avanzati non ti lasciano disconnettere).

Il rischio non è nel timer ma nella **scelta del target**: target difficili hanno pattern più complessi (4+ simboli, opzioni molto simili) → più chance di sbagliare → più chance di detection.

---

## 5. Sistema a Giorni

Il tempo di gioco è scandito in **giorni** (non tempo reale, non timer).

### Progressione iniziale (tutorial implicito)

Il gioco parte lentissimo e accelera esponenzialmente. Nessun tutorial esplicito: il giocatore impara perché ha poco da fare.

| Giorno | Azioni | Simboli | Opzioni | Target | Note |
|--------|--------|---------|---------|--------|------|
| 1 | 1 | 3, pieni | 2 | 2 | Quasi banale, impari il click |
| 2 | 2 | 3, pieni | 3 | 3 | Inizi a scegliere |
| 3+ | 3 | 4 | 3 | 4 | Loop completo, upgrade disponibili |
| 4+ | scala con RAM | scala con tier | scala con tier | scala con Scanner | Curva esponenziale |

Dopo giorno 3 la crescita viene dagli upgrade accumulati. Il giocatore sente la potenza confrontando col giorno 1.

### Valori generali

| Proprietà | Valore iniziale | Con upgrade |
|-----------|----------------|-------------|
| Azioni per giorno | 1 (giorno 1), 2 (giorno 2), 3 (giorno 3+) | fino a 8-10 con RAM |
| Costo azione per hack | 1 (tier 1), 2 (tier 2), 3 (tier 3) | -- |
| Durata reale di un giorno | ~15-20 sec (giorno 1) | ~45-60 sec (più azioni) |

**Fine giorno:**
- Tieni tutti i soldi guadagnati
- Azioni si resettano
- Possibili nuovi target disponibili
- Combo si resetta

Il giorno dà ritmo senza stress. Il giocatore decide come spendere le azioni: tanti hack facili (combo alto) o pochi hack difficili (reward alto per hack).

---

## 6. Combo System

Hack completati con successo **nello stesso giorno** generano combo.

| Hack nel giorno | Moltiplicatore |
|-----------------|---------------|
| 1 | x1.0 |
| 2 | x1.5 |
| 3 | x2.0 |
| 4 | x2.5 |
| 5+ | x3.0 |

**Il combo si applica al reward dell'hack che lo triggera**, non retroattivamente.

Feedback visivo: numeri grandi, colori che cambiano, screen shake crescente, suono escalation.

Strategia: il ramo RAM potenzia i combo (moltiplicatori più alti, bonus azione extra su combo alto).

---

## 7. Skill Tree

Ogni upgrade ha 1 nome = 1 funzione. Costi a scalare, regola d'oro: ~1 upgrade per giorno di gioco.

### CPU — Tempo memorizzazione

Più tempo per guardare il pattern. Include bottone "skip timer" per non aspettare se non serve.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| CPU v2 | +1.5s tempo memorizzazione | $1,500 |
| CPU v3 | +1.5s tempo memorizzazione | $4,000 |
| CPU v4 | +2s tempo memorizzazione | $8,000 |

### RAM — Azioni per giorno

Più azioni = più hack = più soldi.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| RAM v2 | +1 azione/giorno | $2,000 |
| RAM v3 | +1 azione/giorno | $5,000 |
| RAM v4 | +2 azioni/giorno | $12,000 |

### Scripts — Automazione

Hack passivi a inizio giorno, senza spendere azioni.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| Script v1 | Auto-hack 1 target tier 1/giorno (reward 50%) | $2,500 |
| Script v2 | Auto-hack al 100% del reward | $6,000 |
| Script v3 | Auto-hack 2 target/giorno | $14,000 |

### VPN — Detection max

Alza il tetto massimo di detection. Critico perché la detection sale di +1/giorno e non resetta.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| VPN v1 | Detection max +2 (da 5 a 7) | $3,000 |
| VPN v2 | Detection max +3 (da 7 a 10) | $8,000 |
| VPN v3 | Detection max +5 (da 10 a 15) | $18,000 |

### Proxy — Riduzione detection

Costoso. Ferma o inverte la crescita giornaliera della detection.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| Proxy v1 | Detection NON sale a fine giorno | $5,000 |
| Proxy v2 | Detection -1 a fine giorno | $15,000 |

> **Nota**: non sicuri al 100% che la detection crescente sia divertente. Se mette troppa pressione e toglie il piacere, rimuovere la crescita giornaliera e ribilanciare VPN/Proxy. Da valutare con playtest.

### Exploit Kit — Vantaggio nel pattern

Rivela informazioni durante l'hack.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| Exploit v1 | 1 opzione sbagliata evidenziata | $3,500 |
| Exploit v2 | Opzioni ridotte di 1 | $10,000 |

### Overclock — Combo

Combo più potenti.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| Overclock v1 | Combo moltiplicatori +0.5 per tier | $4,000 |
| Overclock v2 | Combo 5+ = x4.0 invece di x3.0 | $12,000 |

### Scanner — Target nel pool

Più target disponibili ogni giorno.

| Nodo | Effetto | Costo indicativo |
|------|---------|-------------------|
| Scanner v1 | 5° target nel pool | $2,500 |
| Scanner v2 | 6° target nel pool | $7,000 |
| Scanner v3 | 7° target nel pool | $16,000 |

### Regole acquisto upgrade

- **Si possono saltare livelli intermedi**: il giocatore paga solo il costo del livello che compra, non i livelli saltati. Il malus è naturale: ha giocato senza i bonus intermedi.
- **Non è possibile comprare tutto in una run**: il bilanciamento economico deve garantire che i soldi totali guadagnabili siano inferiori al costo totale di tutti gli upgrade (~60-70% acquistabile). Il giocatore deve scegliere la sua "build".
- Questo crea rigiocabilità naturale: build diverse = run diverse (heavy CPU vs heavy Scripts vs combo RAM+Overclock).

### Sblocco categorie upgrade per giorno

Non tutte le categorie sono visibili da subito. Si sbloccano organicamente:

| Giorno | Categorie disponibili |
|--------|----------------------|
| 1 | CPU, RAM |
| 3 | + Scripts, Scanner |
| 5 | + VPN |
| 7 | + Proxy, Exploit Kit, Overclock |

> **Nota bilanciamento**: i costi sono indicativi. Il bilanciamento reale verrà fatto con playtest.
> Regola d'oro: a qualsiasi punto della partita, il prossimo upgrade dovrebbe costare circa 1-2 giorni di guadagno.

### Futuro: detection scaling
La detection giornaliera (+1/giorno) potrebbe accelerare nei giorni avanzati (+2/giorno dal giorno 8?). Da valutare.

---

## 8. Target e Progressione

### Tier 1 — Costo 1 azione, $200-500, disponibile da subito

Varianti con difficoltà percepita simile ma challenge diverso:

| Variante | Nome visibile | Simboli | Opzioni | Tempo memo | Note |
|----------|---------------|---------|---------|------------|------|
| A | mail_server | 4 | 3 | 3s | Base, opzioni distinte |
| B | web_server | 4 | 3 | 3s | Opzioni molto simili (1 simbolo diverso) |
| C | dns_server | 5 | 3 | 2.5s | Più simboli, meno tempo |

Naming: per il prototipo usiamo nomi generici espliciti ("mail_server_04", "web_server_12"). I nomi realistici dei servizi (dovecot, postfix, nginx, apache, bind, dnsmasq, exim, sendmail, lighttpd, caddy, unbound, coredns) sono riservati per il futuro come progressione narrativa: all'inizio hackeri "mail_server", quando sei esperto hackeri "dovecot".

Il pool giornaliero pesca un mix di varianti. Stessa fascia economica, pattern diverso = il giocatore non si annoia.

### Tier 2+ — Sbloccati automaticamente per giorno

I tier superiori appaiono automaticamente col passare dei giorni, indipendentemente dagli upgrade.

| Tier | Costo azione | Simboli | Opzioni | Tempo | Reward | Sblocco giorno |
|------|-------------|---------|---------|-------|--------|----------------|
| 2 | 2 | 5 | 4 simili | 3s | $1,500-3,000 | 5 |
| 3 | 3 | 5 | 4 molto simili | 2.5s | $5,000-10,000 | 8 |
| 4 (finale) | tutte | 6 | 5 molto simili | 3s, multi-round | $50,000 | 12 |

**Composizione pool:**
Il pool ha 4 target base (espandibile con Scanner). Regole:
- Almeno 1 target di ogni tier sbloccato
- Il resto riempito a partire dai tier più bassi
- Esempio giorno 8, 5 target: 1 tier 3, 1 tier 2, 3 tier 1
- Esempio giorno 12, 6 target: 1 tier 4, 1 tier 3, 1 tier 2, 3 tier 1

### Target Finale — Mega-corp

Multi-round (3-5 pattern di fila), 6 simboli, 5 opzioni molto simili. Reward $50,000. Triggera l'ending. Sbloccato dal giorno ~12. Il giocatore deve averlo preparato con upgrade sufficienti.

### Pool di target

Ogni giorno il giocatore vede **4 target unici** (5 o 6 con upgrade). Mix di varianti/tier.

**Stato dei target durante il giorno:**

Ogni target mostra: nome, variante (mail/web/dns), reward esatto e costo azione. Il giocatore vede tutto prima di scegliere.

| Stato | UI | Riselezionabile | Note |
|-------|-----|----------------|------|
| Disponibile | Normale | Sì | Stato iniziale |
| Hackerato | Verde, barrato/cambiato | No | Hack riuscito, reward ottenuto |
| Auto-hackerato | Verde con icona script/bot | No | Auto-hack da Scripts, reward segnato, già completato a inizio giorno |
| Skippato | Segnato (es. grigio) | Sì, con pattern nuovo | Il giocatore ha skippato il pattern |
| Fallito | Rosso | No | Detection al massimo, $0 |

I 4 target restano sempre visibili per tutto il giorno. Non spariscono mai: cambiano stato. Questo dà feedback visivo sulla giornata (quanti verdi, quanti rossi).

Fine giorno: tutti i target spariscono, il giorno dopo ne arrivano 4 nuovi.

---

## 9. Progressione Visiva — Il Rig

Il rig del giocatore è visibile come sfondo/area decorativa del canvas.
Cresce automaticamente in base al numero totale di upgrade acquistati.

| Upgrade totali | Rig |
|---------------|-----|
| 0 | 1 monitor piccolo, tastiera, scrivania vuota |
| 3-4 | 2 monitor, qualche cavo |
| 7-8 | 4 monitor, server rack piccolo, LED verdi |
| 10-12 | 6 monitor, rack pieno, LED multicolore, cavi ovunque |
| 15+ (endgame) | Muro di schermi, 2 rack, LED che pulsano, effetto Matrix |

Il rig è **puramente cosmetico** ma dà il senso di crescita visiva tipo "cascate di roba" di Berry Bury Berry.

---

## 10. Fasi di Gioco

| Fase | Giorni | Tempo reale | Cosa succede |
|------|--------|-------------|-------------|
| **Tutorial** | 1-2 | 0-1 min | 1-2 azioni, 2-3 target, pattern semplicissimo (3 simboli, 2 opzioni) |
| **Onboarding** | 3 | 1-2 min | 3 azioni, 4 target, pattern completo (4 simboli, 3 opzioni), primo upgrade |
| **Crescita** | 4-7 | 2-7 min | Target tier 2, sblocchi categorie upgrade, primi combo, rig cresce |
| **Potenza** | 8-11 | 7-12 min | Tier 3, scripts auto-hackano, combo multipli, rig impressionante |
| **Finale** | 12-15 | 12-18 min | Target mega-corp disponibile, hack epico multi-round, ending |

### Demo Mode (pannello admin)

Toggle nell'admin panel per playtest rapidi (~5 min per vedere tutto):
- Reward x3
- Tier 2 al giorno 2, tier 3 al giorno 4, finale al giorno 5
- Categorie upgrade tutte sbloccate al giorno 3
- Stessi numeri nel codice, solo moltiplicatori/tempistiche diverse
- Da implementare quando il gioco è completabile end-to-end

---

## 11. Audio / Visual (linee guida)

### Estetica
- Sfondo scuro (#0a0a0a → #1a1a1a)
- Colori neon: verde hacker (#00ff41), ciano (#00e5ff), magenta per errori (#ff0040)
- Font monospace
- Effetto scanline leggero opzionale

### Audio (placeholder, da definire)
- Click tastiera meccanica su ogni azione
- Beep progressivo durante hack
- Suono soddisfacente su breach completata
- Fanfare crescente su combo (pitch sale col moltiplicatore)
- Suono errore discreto su detection

### Effetti visivi
- Numeri $ che volano verso il totale
- Screen shake su combo (intensità scala col moltiplicatore)
- Flash verde su breach
- Flash rosso su detection
- Particelle/cascata di testo stile Matrix come decorazione al crescere del rig

---

## 12. Scope e Priorità

### MVP (prima sessione di coding)
1. Canvas setup + game loop
2. Pattern matching minigame (tier 1)
3. Sistema soldi + 1 upgrade
4. Sistema giorni con azioni

### V1 (giocabile end-to-end)
5. Tutti i tier di target
6. Skill tree completo (3 rami)
7. Sistema combo
8. Sistema detection
9. Rig visivo (4 stadi)
10. Target finale + ending screen

### Polish
11. Audio
12. Effetti visivi (particelle, shake, flash)
13. Sequence memory minigame (upgrade CPU v5)
14. Bilanciamento con playtest
15. Trama (sessione futura)

---

## 13. Note di Design

- **No idle**: il gioco non progredisce da solo (a parte gli auto-hack da Scripts). Il giocatore è sempre attivo.
- **No prestigio**: una run, un ending. Se vuoi rigiocare, ricominci da zero.
- **No timer reale**: il ritmo viene dal sistema a giorni, non da secondi/minuti.
- **Cadenza costante**: il giocatore compra sempre qualcosa ogni 1-2 giorni. Mai "devo grindare 10 giorni per il prossimo upgrade".
- **Trama**: verrà aggiunta in una sessione futura. Il framework è pronto (target con nomi narrativi, possibili messaggi tra un giorno e l'altro).

### Idee future (backlog UX)
- **Azioni: quadratini → numero arabo**: quando le azioni per giorno superano N (da calibrare, probabilmente 6-8), i quadratini diventano illeggibili. Passare a numero arabo (es. "7/10") oltre quella soglia.
- **Speed bonus**: rispondi prima che il timer scada per un moltiplicatore extra sul reward. Più tempo resta, più guadagni. Crea tensione: aspetto per essere sicuro (safe) o rispondo subito per il bonus (rischio)?
- **Bilanciamento difficoltà varianti**: 5 simboli (dns) percepiti come molto più difficili di 4. Potrebbe servire compensare con più tempo, meno opzioni, o reward più alto. Da calibrare con playtest.

### Idee future (backlog animazioni)
- **Animazione auto-hack**: a inizio giorno, prima che il giocatore agisca, mini animazione per ogni target auto-hackato (testo che scorre, breach completata, reward che appare). Dà peso visivo all'automazione.

### Idee future (backlog visivo)
- **Grafico live hack/soldi**: un grafico che si muove in tempo reale mostrando l'andamento dei guadagni e degli hack completati. Dà movimento allo schermo e senso di progressione.
- **Ticker secondario**: un pannello più piccolo con "rumore di fondo" del mondo hacker. Possibilità: hack globali che avvengono nel mondo, andamento finto di crypto, newsfeed con titoli generati. Pura atmosfera, non gameplay.
- **Salvataggio**: localStorage. Il gioco salva lo stato automaticamente tra i giorni.
- **Piattaforma**: solo desktop. Nessun supporto mobile per ora.
- **Priorità assoluta**: il minigame di pattern matching deve essere divertente *prima* di costruire tutto il resto. La prima sessione di coding produce solo quello, giocabile e testabile.
