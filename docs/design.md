# HACK_RIG — Game Design Document

> Spec implementabile. La sessione di sviluppo legge SOLO questo file.
> Idee future in `backlog.md`, ragionamenti in `notes.md`.

---

## 1. Concept

Sei un hacker alle prime armi. Parti con un PC scrauso e hackeri account email.
Fai soldi, potenzi il rig, sblocchi target sempre più grossi.
Finisci con un muro di schermi e un hack epico contro una mega-corporation.

**Genere**: Incremental / clicker ibrido con minigame attivo
**Piattaforma**: Browser (Canvas 2D + vanilla JS), solo desktop
**Durata**: 10-20 minuti, una sola run, niente prestigio/NG+

---

## 2. Core Loop

```
Scegli target → Memorizza pattern → Rispondi a memoria → Reward ($) + combo
     ↑                                                          ↓
     └────────────────── Spendi $ in upgrade ←──────────────────┘
```

Layout: target list a sinistra, area hack a destra. Tutto in una schermata, zero transizioni.

---

## 3. Minigame: Pattern Matching con Memoria

Il pattern appare per N secondi, poi scompare. Le opzioni appaiono dopo. Il giocatore sceglie a memoria.

```
  HACK: mail_server_04

  Key:  [◆ ▲ ● ◆]    ← visibile per 3 secondi, poi scompare

  A) [◆ ▲ ■ ◆]
  B) [◆ ▲ ● ◆]  ← corretto
  C) [◆ ● ▲ ◆]
```

Interazione: click o tasti numerici (1-4). Skip con tasto S.

---

## 4. Esiti dell'hack

| Esito | Azione | Reward | Combo | Detection |
|-------|--------|--------|-------|-----------|
| Corretto | Consumata | Sì + combo bonus | +1 | Invariata |
| Skip | Consumata | $0 | Reset | Invariata |
| Sbagliato | Consumata | $0 | Reset | +1 |
| Detection al massimo | -- | Hack fallito | Reset | -- |

---

## 5. Detection

- Detection max: **7** (base, aumentabile con VPN)
- Detection **NON si resetta** tra i giorni
- **Giorni 1-2: detection NON sale** (periodo di grazia / tutorial)
- **Dal giorno 3: detection +1 nei giorni dispari** (3, 5, 7, 9, 11, 13, 15)
- Hack sbagliato: detection +1 (sempre, anche nei giorni 1-2)
- Proxy v1 ferma la crescita automatica, Proxy v2 la inverte (-1 nei giorni dispari)
- **Game over** se detection raggiunge il max
- Detection corrente e massima sempre visibili nell'HUD, font grande

---

## 6. Sistema a Giorni

### Progressione iniziale (tutorial implicito)

| Giorno | Azioni | Simboli | Opzioni | Target |
|--------|--------|---------|---------|--------|
| 1 | 1 | 3, pieni | 2 | 2 |
| 2 | 2 | 3, pieni | 3 | 3 |
| 3+ | 3 | 4 | 3 | 4 |
| 4+ | scala con RAM | scala con tier | scala con tier | scala con Scanner |

### Fine giorno
- Tieni tutti i soldi guadagnati
- Azioni si resettano
- Combo si resetta
- Detection +1 (modificato da Proxy)
- Nuovi target generati
- Interazione fine giorno: Tab O click

---

## 7. Combo

Hack con successo nello stesso giorno generano combo.

| Hack nel giorno | Moltiplicatore |
|-----------------|---------------|
| 1 | x1.0 |
| 2 | x1.5 |
| 3 | x2.0 |
| 4 | x2.5 |
| 5+ | x3.0 |

Il combo si applica al reward dell'hack che lo triggera, non retroattivamente.

---

## 8. Upgrade

1 nome = 1 funzione. Si possono saltare livelli intermedi (paghi solo il livello che compri). Non è possibile comprare tutto in una run (~60-70% acquistabile).

### CPU -- Tempo memorizzazione

Più tempo per guardare il pattern. Bottone "skip timer" (Spazio) per non aspettare.

| Nodo | Effetto | Costo |
|------|---------|-------|
| CPU v2 | +1.5s memorizzazione | $900 |
| CPU v3 | +1.5s memorizzazione | $2,400 |
| CPU v4 | +2s memorizzazione | $4,800 |

### RAM -- Azioni per giorno

| Nodo | Effetto | Costo |
|------|---------|-------|
| RAM v2 | +1 azione/giorno | $1,200 |
| RAM v3 | +1 azione/giorno | $3,000 |
| RAM v4 | +2 azioni/giorno | $7,200 |

### Scripts -- Automazione

Target auto-hackati appaiono nel pool già completati (verdi, con icona script/bot, reward segnato, non selezionabili).

| Nodo | Effetto | Costo |
|------|---------|-------|
| Script v1 | Auto-hack 1 target tier 1/giorno (reward 50%) | $1,500 |
| Script v2 | Auto-hack al 100% del reward | $3,600 |
| Script v3 | Auto-hack 2 target/giorno | $8,400 |

### VPN -- Detection max

| Nodo | Effetto | Costo |
|------|---------|-------|
| VPN v1 | Detection max +2 (7→9) | $1,200 |
| VPN v2 | Detection max +3 (9→12) | $3,200 |
| VPN v3 | Detection max +5 (12→17) | $7,200 |

### Proxy -- Riduzione detection

| Nodo | Effetto | Costo |
|------|---------|-------|
| Proxy v1 | Detection NON sale nei giorni dispari | $3,000 |
| Proxy v2 | Detection -1 nei giorni dispari | $9,000 |

### Exploit Kit -- Vantaggio nel pattern

| Nodo | Effetto | Costo |
|------|---------|-------|
| Exploit v1 | 1 opzione sbagliata evidenziata | $2,100 |
| Exploit v2 | Opzioni ridotte di 1 | $6,000 |

### Overclock -- Combo

| Nodo | Effetto | Costo |
|------|---------|-------|
| Overclock v1 | Combo moltiplicatori +0.5 per tier | $2,400 |
| Overclock v2 | Combo 5+ = x4.0 invece di x3.0 | $7,200 |

### Scanner -- Target nel pool

| Nodo | Effetto | Costo |
|------|---------|-------|
| Scanner v1 | 5° target nel pool | $1,500 |
| Scanner v2 | 6° target nel pool | $4,200 |
| Scanner v3 | 7° target nel pool | $9,600 |

### Sblocco categorie per giorno

| Giorno | Nuova categoria |
|--------|----------------|
| 2 | CPU |
| 3 | RAM |
| 4 | Scripts |
| 5 | Scanner |
| 6 | VPN |
| 7 | Exploit Kit |
| 8 | Overclock |
| 9 | Proxy |

### UI Skill Tree
- Accessibile con Tab dalla schermata target
- Font leggibile, testi dentro i rettangoli (tronca/wrappa se necessario)
- Per ogni nodo: nome, effetto, costo, stato (acquistabile verde / troppo caro grigio / comprato ciano)

---

## 9. Target e Progressione

### Tier 1 -- Costo 1 azione, $300-700

| Variante | Nome visibile | Simboli | Opzioni | Tempo memo | Note |
|----------|---------------|---------|---------|------------|------|
| A | mail_server | 4 | 3 | 3s | Opzioni distinte |
| B | web_server | 4 | 3 | 3s | Opzioni molto simili (1 simbolo diverso) |
| C | dns_server | 5 | 3 | 2.5s | Più simboli, meno tempo |

### Tier 2+ -- Sblocco automatico per giorno

| Tier | Costo azione | Simboli | Opzioni | Tempo | Reward | Giorno sblocco |
|------|-------------|---------|---------|-------|--------|----------------|
| 2 | 2 | 5 | 4 simili | 3s | $2,000-4,000 | 5 |
| 3 | 3 | 5 | 4 molto simili | 2.5s | $7,000-12,000 | 8 |
| 4 (finale) | tutte | 6 | 5 molto simili | 3s, multi-round (3-5 pattern) | $50,000 | 12 |

### Composizione pool
- Base: 4 target (espandibile con Scanner)
- Almeno 1 target di ogni tier sbloccato
- Resto riempito dai tier più bassi
- Naming generico: "mail_server_04", "web_server_12", "dns_server_03"

### Stato target durante il giorno

| Stato | UI | Riselezionabile |
|-------|-----|----------------|
| Disponibile | Normale | Sì |
| Hackerato | Verde | No |
| Auto-hackerato | Verde + icona script | No |
| Skippato | Grigio | Sì (pattern nuovo) |
| Fallito | Rosso | No |

Ogni target mostra: nome, tipo, reward esatto, costo azione. Tutti restano visibili per tutto il giorno.

### Target Finale -- MEGACORP_MAINFRAME

- Appare dal giorno 12+ come target aggiuntivo in cima alla lista (non conta come slot Scanner)
- Bordo oro/giallo, si distingue dal resto. Tag "FINALE" visibile.
- Nome: "MEGACORP_MAINFRAME"
- Costo: TUTTE le azioni del giorno
- Reward: $50,000
- Multi-round: 3-5 pattern di fila, difficoltà crescente (round 1: 5 simboli 4 opzioni, round 5: 6 simboli 5 opzioni molto simili)
- Errore durante il finale: detection +1 ma si continua il round (non si resetta)
- Detection al max durante il finale: fallito, torni alla lista. Puoi ritentare il giorno dopo.
- Il giocatore può aspettare (giorno 13, 14...) per comprare più upgrade prima di tentare.

### Ending -- Report Card

Completare il target finale mostra la schermata ending:

```
HACK COMPLETE

Giorni:            13
Soldi guadagnati:  $47,350
Soldi spesi:       $38,000
Hack riusciti:     34
Hack falliti:      4
Hack skippati:     7
Detection finale:  8/10
```

Estetica: sfondo scuro, testo verde grande, stile terminale. Nessun rating per ora (lo aggiungiamo dopo i playtest).

---

## 10. Schermate

Nomi canonici, usare questi in tutti i prompt e nel codice.

| Schermata | Cosa vedi | Stato nel codice |
|-----------|-----------|-----------------|
| **SPLASH** | Boot sequence all'avvio | _(non ancora implementata)_ |
| **IDLE** | Target a sinistra, terminale in attesa a destra | `hack === null` |
| **MEMORIZE** | Pattern visibile, timer che scorre | `hack.phase === 'memorize'` |
| **CHOOSE** | Opzioni visibili, pattern nascosto | `hack.phase === 'choose'` |
| **FEEDBACK** | Flash breach/wrong/skip | Effetto temporaneo post-choose |
| **RIG** | Overlay griglia upgrade | `showSkillTree === true` |
| **DAY-END** | Riepilogo giorno, detection | `showDayEnd === true` |
| **GAME-OVER** | Detection al massimo, fine partita | `gameOver === true` |
| **REPORT** | Stats finali, bottone copia report | `finaleComplete === true` |

---

## 11. Fasi di Gioco

| Fase | Giorni | Tempo reale | Cosa succede |
|------|--------|-------------|-------------|
| Tutorial | 1-2 | 0-1 min | 1-2 azioni, 2-3 target, pattern semplicissimo |
| Onboarding | 3 | 1-2 min | 3 azioni, 4 target, pattern completo, primo upgrade |
| Crescita | 4-7 | 2-7 min | Tier 2, nuove categorie upgrade, combo |
| Potenza | 8-11 | 7-12 min | Tier 3, scripts, combo multipli |
| Finale | 12-15 | 12-18 min | Mega-corp, hack multi-round, ending |

---

## 11. Estetica

- Sfondo scuro (#0a0a0a → #1a1a1a)
- Colori neon: verde hacker (#00ff41), ciano (#00e5ff), magenta errori (#ff0040)
- Font monospace
