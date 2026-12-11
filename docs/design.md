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
**Durata**: ~5 minuti, una sola run, niente prestigio/NG+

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
| Sbagliato | Consumata | $0 | Reset | +tier (T1=1, T2=2, T3=3) |
| Detection al massimo | -- | Hack fallito | Reset | -- |

---

## 5. Detection

- Detection max: **7** (base, aumentabile con VPN)
- Detection **NON si resetta** tra i giorni
- **Giorni 1-2: detection NON sale** (periodo di grazia / tutorial)
- **Crescita variabile per giorno**: `{3:+1, 5:+1, 7:+1, 9:+2, 11:+2, 13:+3, 15:+4}` (non ogni giorno dispari)
- Hack sbagliato: **detection +tier** (T1=+1, T2=+2, T3=+3; finale resta +1). Sempre, anche nei giorni 1-2.
- **Job card**: T2/T3 mostrano `⚠+N DET` (giallo T2, magenta T3) accanto al costo azione
- **Day-end pulse**: se detection è salita durante il giorno, il testo detection pulsa magenta per ~1.5s
- Proxy v1 azzera la crescita giornaliera, Proxy v2 la riduce di 1 (può diventare negativa)
- **Game over** se detection raggiunge il max
- **HUD progressivo**: la barra DET è nascosta fino a `detection > 0` oppure `day >= 3`. Poi resta visibile per sempre.

---

## 6. Sistema a Giorni

### Progressione iniziale (tutorial implicito)

| Giorno | Azioni | Job nel pool | Varianti attive |
|--------|--------|-------------|-----------------|
| 1 | 1 | 2 + Day Job | mail/web/dns T1 (4 simboli, max 2 opzioni) |
| 2 | 2 | 3 + Day Job | mail/web/dns T1 (max 3 opzioni) |
| 3+ | 3 | 4 + Day Job | scala con tier e Scanner (nessun cap opzioni) |

### Fine giorno
- Il day-end **non scatta mai automaticamente**. Il giocatore resta in IDLE con 0 azioni e preme **E** quando è pronto.
- Con 0 azioni: messaggio "Nessuna azione rimasta" sopra il bottone End Day. Il giocatore può ancora aprire il RIG per comprare upgrade.
- Tieni tutti i soldi guadagnati
- Azioni si resettano (base per giorno + bonus RAM)
- Combo si resetta
- Detection sale nei giorni definiti da config (modificato da Proxy)
- Nuovi job generati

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

### Decoder -- Tempo memorizzazione

Più tempo per guardare il pattern. Bottone "skip timer" (Spazio) per non aspettare.

| Nodo | Effetto | Costo |
|------|---------|-------|
| Decoder v2 | +1.5s memorizzazione | $900 |
| Decoder v3 | +1.5s memorizzazione | $2,400 |
| Decoder v4 | +2s memorizzazione | $4,800 |

### RAM -- Azioni per giorno

| Nodo | Effetto | Costo |
|------|---------|-------|
| RAM 16GB | +1 azione/giorno | $1,200 |
| RAM 32GB | +1 azione/giorno | $3,000 |
| RAM 64GB | +2 azioni/giorno | $7,200 |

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
| Overclock v2 | Combo moltiplicatori +0.5 per tier (cumula con v1) | $7,200 |

### Scanner -- Target nel pool

| Nodo | Effetto | Costo |
|------|---------|-------|
| Scanner v1 | 5° target nel pool | $1,500 |
| Scanner v2 | 6° target nel pool | $4,200 |
| Scanner v3 | 7° target nel pool | $9,600 |

### Sblocco upgrade per giorno (v2)

| Giorno | Upgrade sbloccati (day gate) |
|--------|------------------------------|
| 2 | CPU (3 livelli), RAM (3 livelli) |
| 3 | HTTP Exploit Kit |
| 4 | VPN (2 livelli), DNS Spoof Toolkit |

Decoder, Cryptominer, Overclock e Botnet non hanno day gate — appaiono quando il prerequisito è soddisfatto (es. Decoder v1 richiede RAM 8GB, Overclock v1 richiede Miner v1).

### UI RIG (upgrade screen)
- Accessibile con Tab dalla schermata IDLE (dal giorno 3+)
- **Due modalità**: IDLE (mostra solo upgrade posseduti, "il tuo PC") e DAY-END (shop con prezzi e acquisti)
- **Navigazione**: frecce ←→ tra categorie, ↑↓ tra nodi, Enter per comprare. Mouse click sempre funzionante.
- Per ogni nodo: nome, effetto, costo, stato (acquistabile verde / troppo caro grigio / comprato ciano)

---

## 9. Job e Progressione

### Identità varianti (costante attraverso i tier)

Ogni variante ha una leva dominante che la distingue:
- **mail**: più opzioni, ben distinte ("tante porte, le distingui")
- **web**: meno opzioni, swap di posizione ("poche porte, quale era?")
- **dns**: meno tempo ("corri")

### Tabella varianti per tier

| | Simboli | mail (opz, tipo) | web (opz, tipo) | dns (opz, tipo, tempo) |
|--|---------|-------------------|------------------|-------------------------|
| T1 | 4 | 3, distinte, 3s | 2, swap, 3s | 3, distinte, 2.5s |
| T2 | 5 | 4, distinte, 3s | 3, swap, 3s | 3, distinte, 2s |
| T3 | 5 | 4, simili, 2.5s | 4, swap, 2.5s | 4, distinte, 1.5s |

- **swap**: le opzioni sbagliate hanno gli stessi simboli in ordine diverso (scambio di posizione)
- **simili**: le opzioni sbagliate differiscono di 1 solo simbolo
- **distinte**: le opzioni sbagliate differiscono di 2+ simboli

### Reward e costi per tier

| Tier | Costo azione | Reward | Giorno sblocco |
|------|-------------|--------|----------------|
| 1 | 1 | $300-700 | 1 |
| 2 | 2 | $2,000-4,000 | 5 |
| 3 | 3 | $7,000-12,000 | 8 |
| Finale | tutte | $50,000 | 12 |

### Day Job

Job sempre disponibile, in fondo alla lista, non conta come slot Scanner.
- Costa 1 azione, reward fisso $75
- NO combo (non incrementa né resetta), NO detection, NO pattern
- Click → reward immediato. Ripetibile nello stesso giorno.
- Non può essere auto-hackato da Scripts.
- UI: colore grigio/spento, "1 ACT • no combo"

### Composizione pool
- Base: dipende dal giorno (2/3/4), espandibile con Scanner
- Almeno 1 job di ogni tier sbloccato
- Resto riempito dai tier più bassi
- Day Job sempre in fondo (non conta come slot)
- Finale in cima dal giorno 12+ (non conta come slot)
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
- Errore durante il finale: detection +1, hack terminato. Il job resta disponibile per ritentare.
- Detection al max durante il finale: game over.
- Il giocatore può aspettare (giorno 13, 14...) per comprare più upgrade prima di tentare.

### Ending -- Report Card

Completare il target finale mostra la schermata ending:

```
MEGACORP BREACHED

Giorni:            13
Soldi guadagnati:  $47,350
Soldi spesi:       $38,000
Hack riusciti:     34
Hack falliti:      4
Hack skippati:     7
Detection finale:  8/10
```

Estetica: sfondo scuro, testo verde grande, stile terminale. Nessun rating per ora (lo aggiungiamo dopo i playtest).
Bottone restart cliccabile (o Enter) per ricominciare la partita.

### Report clipboard

Il bottone "📋 Copia report" genera un report testuale dettagliato:
- Header con versione, giorni, soldi, stats hack, detection, esito
- **Build**: upgrade raggruppati per giorno di acquisto con nome e costo
- **Hack log**: ogni hack raggruppato per giorno con nome job, tier ed esito (✓/✗/↷)

---

## 10. Schermate

Nomi canonici, usare questi in tutti i prompt e nel codice.

| Schermata | Cosa vedi | Stato nel codice |
|-----------|-----------|-----------------|
| **SPLASH** | Boot sequence all'avvio, richiede Enter/click per proseguire (gesto utente per audio) | `phase === 'splash'` |
| **IDLE** | Job a sinistra, terminale in attesa a destra. Con 0 azioni: messaggio + bottone End Day | `hack === null` |
| **MEMORIZE** | Pattern visibile, timer che scorre | `hack.phase === 'memorize'` |
| **CHOOSE** | Opzioni visibili, pattern nascosto | `hack.phase === 'choose'` |
| **FEEDBACK** | Flash breach/wrong/skip | Effetto temporaneo post-choose |
| **RIG** | Overlay griglia upgrade | `showRig === true` |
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

## 12. Estetica

- Sfondo scuro (#0a0a0a → #1a1a1a)
- Testo primario bianco (#e0e0e0), secondario (#aaaaaa), terziario (#999999)
- Verde (#00ff41) solo per: soldi, breach riuscita, reward, flash positivo
- Ciano (#00e5ff) per selezione/interazione, magenta (#ff0040) per errori/pericolo
- Grigio (#777) decorativo/disabilitato, grayDark (#333) solo per bordi (mai testo)
- Font monospace
- Versione visibile in basso a destra nel canvas (da `src/version.js`, formato `v0.AAMMGG.HHMM`, aggiornata automaticamente dal pre-commit hook)
- **Admin panel** (F2): visibile solo su localhost / 127.0.0.1 / file://. Su host remoti è completamente nascosto. Bottoni: Pause, Hint, +$500, +$5K, +$1M, +1 Day, Reset, Report.

---

## 13. Localizzazione

- **Lingue**: inglese (default) e italiano. Nessuna altra lingua prevista.
- **Default**: inglese (`en`). Pensato per pubblico internazionale (itch.io).
- **Pulsante cambio lingua**: angolo alto destra del canvas, sempre visibile. Mostra bandiera+sigla dell'altra lingua (🇮🇹 IT / 🇬🇧 EN). Click cambia lingua a runtime senza ricaricare la pagina.
- **Persistenza**: la scelta viene salvata in `localStorage` (`hack-rig-lang`). Priorità: localStorage > URL param `?lang=` > default `'en'`.
- **Implementazione**: `src/config/i18n/i18n.js` espone `t(key, params)`, `loadI18n(lang)`, `switchLanguage(lang)`, `getCurrentLang()`. Le stringhe sono in `src/config/i18n/en.json` e `it.json`.
- **Glossario intoccabile** (restano uguali in entrambe le lingue): hack, target, tier, reward, combo, skip, breach, detection, auto-hack, rig, exploit, proxy, overclock, scanner, CPU, RAM, VPN, Scripts, DET.
