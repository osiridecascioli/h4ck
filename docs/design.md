# HACK_RIG v2 — Game Design Document

> Spec implementabile. La sessione di sviluppo legge SOLO questo file.
> Idee future in `backlog.md`, ragionamenti in `notes.md`.

---

## 1. Concept

Sei un hacker alle prime armi. Parti con un laptop scrauso e hackeri account email.
Fai soldi, potenzi il rig, sblocchi target sempre più grossi.
Finisci con una server room e un hack epico contro una mega-corporation.

**Genere**: Incremental / casual con minigame attivo (rhythm-hack)
**Piattaforma**: Browser (DOM + vanilla JS), solo desktop
**Durata**: ~5 minuti, una sola run, niente prestigio/NG+

---

## 2. Core Loop

```
Desktop (hub) → Click hack → Rhythm sequence → Reward ($) + combo
     ↑                                                    ↓
     └──────────────── Spendi $ in upgrade ←──────────────┘
```

Il desktop è lo stato di riposo. Il giocatore decide quando hackerare e quando esplorare/comprare.

---

## 3. Minigame: Rhythm-Hack

4 simboli fissi: ★ ■ ● ▲, mappati su 4 tasti (WASD o frecce) o 4 bottoni cliccabili.

Compare un simbolo → premi il tasto corrispondente → prossimo simbolo. Veloce, reattivo, micro-skill (reazione, non memorizzazione).

Niente fallimento critico — simbolo sbagliato = riprovi, ma il timer del giorno scorre.

**Progressione per tier:**

| Job | Simboli in sequenza | Reward |
|-----|---------------------|--------|
| MAIL T1 | 1 | $50 |
| MAIL T2 | 2 | $200 |
| WEB 2-sym | 2 | $350 |
| WEB 3-sym | 3 | $600 |
| DNS 3-sym | 3 | $700 |
| DNS 4-sym | 4 | $1,000 |

---

## 4. Job e Progressione

### Pool e sblocco

I job vengono estratti random dal pool sbloccato. Il giocatore non sceglie quale fare.

- Pool iniziale: {MAIL T1}
- Giorno 2: si aggiunge MAIL T2
- WEB: si sblocca comprando HTTP Exploit Kit
- DNS: si sblocca comprando DNS Spoof Toolkit

### Stato job

Ogni job completato mostra reward guadagnato. I job auto-completati (Decoder/Botnet) mostrano icona automazione.

---

## 5. Sistema a Giorni

### Durata reale

Il giorno dura **10 secondi reali** (base, estendibile con CPU). Il giocatore fa quanti hack riesce in quel tempo. Nessun timer sull'hack singolo.

- 13 giorni × 10s = ~130s di gameplay puro + transizioni = ~5 minuti totale
- Il "giorno" avanza quando il giocatore clicca hack dal desktop
- Fine giorno: si torna al desktop. Il giocatore decide quando ripartire.

### Progressione iniziale (tutorial implicito)

| Giorno | Cosa succede |
|--------|-------------|
| 1 | Solo MAIL T1 (1 simbolo). Impari i tasti. |
| 2 | MAIL T2 aggiunto (2 simboli). Shop si sblocca (CPU, RAM). |
| 3 | HTTP Exploit Kit disponibile nello shop. |
| 4+ | VPN, DNS Spoof disponibili. Scala con upgrade. |

---

## 6. Combo

Hack consecutivi riusciti nello stesso giorno generano combo.

| Hack nel giorno | Moltiplicatore |
|-----------------|---------------|
| 1 | x1.0 |
| 2 | x1.5 |
| 3 | x2.0 |
| 4 | x2.5 |
| 5+ | x3.0 |

Il combo si applica al reward dell'hack che lo triggera, non retroattivamente.
Il combo funziona col rhythm-hack: ogni sequenza completata (non ogni simbolo) incrementa il contatore. Il timer reale scorre indipendentemente — più hack fai in un giorno, più alto il moltiplicatore. Reset a fine giorno.

**Il combo base (fino a x1.5) è sempre attivo.** L'upgrade Pipeline alza il cap del moltiplicatore oltre x1.5.

---

## 7. Upgrade

9 categorie, ~23 upgrade. 1 nome = 1 funzione. Non è possibile comprare tutto in una run (~60-70% acquistabile).

### CPU — Tempo giorno

| Nodo | Effetto | Costo |
|------|---------|-------|
| i3-12100 | (base, 10s) | — |
| i5-13600K | +3s (→ 13s) | $2,500 |
| i7-14700K | +3s (→ 16s) | $8,000 |
| i9-14900K | +4s (→ 20s) | $25,000 |

### RAM — Prerequisito software

| Nodo | Effetto | Costo |
|------|---------|-------|
| 4GB DDR4 | (base, incluso) | — |
| 8GB DDR4 | Sblocca Decoder v1 | $1,000 |
| 16GB DDR5 | Sblocca Decoder v2, Miner v1 | $5,000 |
| 64GB DDR5 | Sblocca Decoder v3, Botnet v1 | $18,000 |

### Decoder — Riduzione simboli / hint

Riduce permanentemente i simboli attivi nel rhythm-hack, o evidenzia il bottone giusto. Il giocatore deve sempre premere — il Decoder non auto-completa mai.

| Nodo | Effetto | Costo | Requisito |
|------|---------|-------|-----------|
| Decoder v1 | Disabilita `%` — sequenze usano solo `# @ $` (3 simboli) | $1,500 | RAM 8GB |
| Decoder v2 | Disabilita `$ %` — sequenze usano solo `# @` (2 simboli) | $6,000 | RAM 16GB |
| Decoder v3 | 2 simboli (`# @`) + il bottone corretto si illumina (hint ciano) | $20,000 | RAM 64GB |

**Visual v1/v2:** i bottoni dei simboli rimossi sono sempre dim (opacity 0.2, non cliccabili).
**Visual v3:** stessi 2 simboli di v2, MA il bottone corretto ha bordo ciano + glow. Il giocatore non guarda il simbolo grande — guarda quale bottone brilla. Reazione pura.

### Cryptominer — Passive income

Genera $/s sempre, finché la finestra miner è aperta. Non si ferma durante l'hack.

| Nodo | Effetto | Costo | Requisito |
|------|---------|-------|-----------|
| Miner v1 | $80/s | $2,500 | RAM 16GB |
| Miner v2 | $250/s | $10,000 | — |
| Miner v3 | $600/s | $30,000 | — |

### Botnet — Full auto-hack

| Nodo | Effetto | Costo | Requisito |
|------|---------|-------|-----------|
| Botnet v1 | Auto-hack completo | $15,000 | RAM 64GB |

**Feedback visivo Botnet:**
- **Finestra Botnet**: boot sequence al primo avvio (5 righe stile `> CMD... OK`, delay 350ms/step), poi stato live.
- **Exploit runner con Botnet attiva**: finestra ridotta a ~1/4 della grandezza normale (tutto proporzionalmente più piccolo), overlay semi-trasparente `🤖 BOTNET ACTIVE — AUTO-HACK RUNNING`. I simboli si risolvono da soli. Il messaggio è: la macchina fa il lavoro, tu non servi più qui.
- **Title bar exploit runner**: mostra `🤖` quando la Botnet è attiva.

### Network — Sblocco tipi di job

| Nodo | Effetto | Costo |
|------|---------|-------|
| HTTP Exploit Kit | Sblocca WEB jobs | $1,200 |
| DNS Spoof Toolkit | Sblocca DNS jobs | $3,000 |

### Pipeline — Combo multiplier

Il combo base (x1.5) è gratis. La Pipeline alza il cap.

| Nodo | Icona | Effetto | Costo |
|------|-------|---------|-------|
| Pipeline v1 | 🔗 | Combo fino a x2.5 | $1,500 |
| Pipeline v2 | 🔗 | Combo fino a x3.0 | $5,000 |

Disponibilità: Pipeline v1 appare al giorno 2 (insieme a CPU e RAM). v2: solo prerequisito v1.

### VPN — Reward bonus

| Nodo | Effetto | Costo |
|------|---------|-------|
| VPN v1 | Reward +20% | $1,500 |
| VPN v2 | Reward +40% | $5,000 |

### Overclock — Velocizza automazione

| Nodo | Effetto | Costo |
|------|---------|-------|
| Overclock v1 | Cryptominer 50% faster | $7,000 |
| Overclock v2 | Cryptominer 100% faster | $22,000 |

### Sblocco upgrade per giorno (progressive disclosure)

| Giorno | Upgrade sbloccati nello shop |
|--------|------------------------------|
| 2 | CPU, RAM, Pipeline |
| 3 | HTTP Exploit Kit |
| 4 | VPN, DNS Spoof Toolkit |

Decoder, Cryptominer, Pipeline v2/v3, Overclock e Botnet: solo prerequisiti, nessun day gate.

### Endgame — Gate fase 2

| Nodo | Effetto | Costo | Requisito |
|------|---------|-------|-----------|
| Rack Server | Seconda macchina (gate fase 3) | $150,000 | Botnet v1 |

### Costo totale upgrade: ~$194k (senza Rack), ~$344k (con Rack)

Non è possibile comprare tutto — il budget forza scelte di build.

### Upgrade data centralizzata

Tutto in `src/v2/data/upgrades.js` — nome, icona, costo, desc, tooltip, prerequisiti, effetti.

---

## 8. UI: Desktop come Hub

Il desktop è lo stato di riposo. Niente schermata day-end separata.

- **Splash** (Enter/click → init audio + boot beep) → desktop
- Icone sul desktop: hack (avvia giorno), shop/rig, e placeholder (cestino, note, music, settings)
- Finestre trascinabili con X chiudibile
- **exploit_runner**: esiste solo durante l'hack, si apre/chiude con la sessione hack
- **activity_log**: si apre col primo hack, resta aperta, rispetta la chiusura utente

---

## 9. UI: RIG / Shop

- Accessibile dal desktop (icona o Tab)
- **Due contesti**: dal desktop (mostra solo upgrade posseduti, "il tuo PC") e post-giorno (shop con prezzi e acquisti)
- **Layout a colonne**: CPU | RAM | Decoder | Miner+Botnet | Network | VPN | OC. Colonne vuote compattate.
- Navigazione: frecce ←→ tra categorie, ↑↓ tra nodi, Enter per comprare. Mouse click sempre funzionante.
- Per ogni nodo: nome, effetto, costo, stato (acquistabile / troppo caro / comprato)

---

## 10. Struttura a Fasi

4 fasi visive = 4 fasi di gameplay. Gate tra fasi = acquisto hardware costoso.
Pattern: accumula → spendi tutto → il gioco cambia.

| Fase | Visivo | Gameplay | Gate → prossima fase |
|------|--------|----------|----------------------|
| 1. Laptop | Cameretta | Hack manuali, compri pezzi | Compri CPU+RAM → reboot → PC |
| 2. PC | Scrivania seria | Automazione, il PC lavora per te | Compri seconda macchina (upgrade costoso) |
| 3. Multi-PC | Stanza piena | Gestisci allocazione N macchine | Compri MEGACORP ACCESS |
| 4. Server room | Rack, difese | Ti difendi dalla "polizia" (TBD) | Finale del gioco |

### Fase 1 — Laptop (✅ implementata)
Hack manuali con rhythm-hack. Compri CPU, RAM, Decoder, Miner, Network, VPN, Overclock. Vedi sezione 7.

### Fase 2 — PC
Il PC lavora per te. Non servono meccaniche nuove — servono **feedback visivi** dell'automazione (Miner, Decoder, Botnet in azione) e scala economica di dopamina. Il giocatore guarda, potenzia, e i numeri salgono.

### Fase 3 — Multi-PC
- **Apertura**: compri macchina #2 (gate da fase 2)
- **Gameplay**: allochi macchine tra task (mining/hacking/scanning). Interfaccia +/- o click. Compri altre macchine (ogni successiva più costosa). Max 4-5 macchine.
- **Climax**: compri "MEGACORP ACCESS" — l'upgrade più costoso del gioco. Non è un minigame, è un investimento. Il breach parte da solo (le macchine lo fanno per te).
- **Chiusura**: animazione breach automatica (log che scorrono, tensione) → si apre fase 4.
- Le macchine NON si bruciano — servono in fase 4.
- **[DA DEFINIRE]**: interfaccia allocazione, costi macchine, costo MEGACORP ACCESS, scala economica.

### Fase 4 — Server room (📦 parcheggiata)
Twist post-megacorp: la "polizia" ti dà la caccia, devi difenderti. L'infrastruttura non è il premio, è il bunker. Detection diventa meccanica vera. Si progetta dopo che le fasi 1-3 funzionano.

### Transizioni visive
Ogni gate innesca una reboot sequence → il desktop cambia aspetto.

| Transizione | Trigger |
|-------------|---------|
| Laptop → PC | CPU ≥ i5 + RAM ≥ 16GB |
| PC → Multi-PC | Compri macchina #2 |
| Multi-PC → Server room | MEGACORP breach completato |

---

## 11. Schermate

| Schermata | Cosa vedi | Stato |
|-----------|-----------|-------|
| **SPLASH** | Boot sequence, richiede Enter/click (gesto utente per audio) | `phase === 'splash'` |
| **DESKTOP** | Hub: icone, finestre, miner visibile. Il giocatore esplora/compra. | `phase === 'desktop'` |
| **HACKING** | Rhythm-hack attivo, timer giorno visibile | `phase === 'hacking'` |
| **RIG/SHOP** | Overlay griglia upgrade | `showRig === true` |
| **REPORT** | Stats finali | `finaleComplete === true` |
| **GAME-OVER** | **[DA DEFINIRE]** Solo se detection diventa meccanica | — |

---

## 12. Fasi di Gioco (timing)

| Fase | Durata target | Cosa succede |
|------|---------------|-------------|
| 1. Laptop | ~2 min | MAIL/WEB/DNS, impari, compri pezzi, $50→$1k |
| 2. PC | ~3 min | Automazione visibile, miner, botnet, $1k→$20k |
| 3. Multi-PC | ~5 min | N macchine, allocazione, MEGACORP breach, $20k→$500k |
| 4. Server room | ~5 min | Difesa (📦 parcheggiata), $500k→$M+ |

Totale: ~15 min. Comprimibile per prototipo, diluibile per release.

---

## 13. Estetica

### Palette colori v2

| Colore | Hex | Uso |
|--------|-----|-----|
| Verde | #00ff41 | Solo soldi/guadagni |
| Ciano | #00e5ff | UI, titoli finestra, HUD info, hover |
| Rosso | #ff4444 | Errori, troppo caro |
| Giallo | #ffaa00 | Spese/acquisti, breaking news |
| Verde scuro | #2a7a2a | Owned (conquista) |
| Bianco | #e0e0e0 | Testo normale |
| Sfondo | #0a0a0a → #1a1a1a | Background |

- Font monospace
- Versione visibile in basso a destra (da `src/version.js`, formato `v0.AAMMGG.HHMM`)
- **Admin panel** (F2): visibile solo su localhost / 127.0.0.1 / file://. Su host remoti nascosto.

---

## 14. Localizzazione

- **Lingue**: inglese (default) e italiano.
- **Pulsante cambio lingua**: angolo alto destra, sempre visibile. 🇮🇹 IT / 🇬🇧 EN.
- **Persistenza**: `localStorage` (`hack-rig-lang`). Priorità: localStorage > URL param `?lang=` > default `'en'`.
- **Implementazione**: `src/config/i18n/i18n.js` espone `t(key, params)`, `loadI18n(lang)`, `switchLanguage(lang)`, `getCurrentLang()`.
- **Glossario intoccabile** (uguali in entrambe le lingue): hack, target, tier, reward, combo, skip, breach, detection, auto-hack, rig, exploit, proxy, overclock, scanner, CPU, RAM, VPN, Scripts, DET.

---

## 15. Ticker / Newsfeed

Già implementato. Striscia news in basso, reagisce ai job completati. Template per tipo (mail/web/dns).

---

## 16. Detection

Fasi 1-3: solo **flavour** (testo nel ticker, barra cosmetica senza conseguenze).
Fase 4: diventa **meccanica vera** (countdown, difesa). Dettagli parcheggiati con la fase 4.

---

## 17. Ending / Report Card

**[DA DEFINIRE]** L'ending arriva dopo la fase 4 (parcheggiata). Per il prototipo, MEGACORP breach mostra una report card temporanea:

```
MEGACORP BREACHED

Soldi guadagnati:  $XXX,XXX
Soldi spesi:       $XXX,XXX
Macchine:          N
Hack completati:   XX
```

Estetica: sfondo scuro, testo verde grande, stile terminale.
Bottone restart (Enter) per ricominciare.
Bottone "📋 Copia report" per clipboard.
