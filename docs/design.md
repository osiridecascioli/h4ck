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
**Durata**: ~8-10 minuti, una sola run, niente prestigio/NG+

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
- Icone sul desktop: hack (avvia giorno), shop/rig
- Finestre trascinabili con X chiudibile (fasi 1-2), fisse nel monitor (fase 3)
- **exploit_runner**: esiste solo durante l'hack, si apre/chiude con la sessione hack
- **activity_log**: si apre col primo hack, resta aperta, rispetta la chiusura utente
- **Taskbar**: barra in basso al desktop, contiene calendario (DAY X) a destra stile orologio Windows. Visibile in fasi 1-2, nascosta in fase 3.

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
| 1. Laptop | Laptop con tastiera | Hack manuali, compri pezzi | CPU ≥ i5 + RAM ≥ 16GB → reboot → PC |
| 2. PC | Monitor singolo | Automazione, il PC lavora per te | Rack Server ($150k) → reboot → Dual monitor |
| 3. Dual Monitor | 2 monitor affiancati | Fleet management, MEGACORP breach | Breach completato (dmg ≥ defenses) |
| 4. Server room | Rack (📦 parcheggiata) | Difesa — TBD | Finale del gioco |

### Fase 1 — Laptop (✅ implementata)
Hack manuali con rhythm-hack. Compri CPU, RAM, Decoder, Miner, Network, VPN, Overclock. Vedi sezione 7.

### Fase 2 — PC (✅ implementata)
Il PC lavora per te. Feedback visivi dell'automazione (Miner, Decoder, Botnet in azione) e scala economica di dopamina. Il giocatore guarda, potenzia, e i numeri salgono. Gate: Rack Server ($150k, richiede Botnet v1).

### Fase 3 — Dual Monitor (✅ implementata)

#### Transizione
Acquisto Rack Server → sequenza unificata: boot rapido ("RACK SERVER — POST OK, FLEET CONTROLLER ONLINE") → mission briefing ("TARGET ACQUIRED — MEGACORP. Breach their defenses.") → Enter → fase 3.

#### Cornice visiva
Due monitor affiancati (`#dual-frame`): sinistro 600×540px, destro 600×540px, gap 10px, `#dual-bar` sotto entrambi (1210×46px). Le finestre sono fisse (no drag) — riempiono il proprio monitor.

#### Layout
- **Monitor sinistro**: Fleet Manager (lista macchine, buy, assegnazione task) + wallet
- **Monitor destro**: parte spento. Si accende al primo click su una macchina nel fleet → Machine Detail (stats, moltiplicatori, upgrade, task picker) + Activity Feed
- **Dual bar**: pannello MEGACORP (barra progress, defenses, patching rate, warning) + wallet

#### Gameplay: Fleet Management
Il PC della fase 2 diventa Node-01 (balanced, 1x/1x/1x/1x, su MINE). Il giocatore compra macchine, sceglie il tipo, assegna task, e upgrada tier.

**5 slot macchina**, costi crescenti per slot:

| Slot | Costo |
|------|-------|
| Node-01 | FREE (ex-PC fase 2) |
| Node-02 | $90,000 |
| Node-03 | $180,000 |
| Node-04 | $360,000 |
| Node-05 | $600,000 |

**4 tipi di macchina** (il tipo si sceglie all'acquisto, non si cambia):

| Tipo | MINE | LAUNDER | HACK | SCAN | Purpose |
|------|:----:|:-------:|:----:|:----:|---------|
| GPU Cluster | 2x | 1x | 0.5x | 0.5x | Income machine — generates money fast |
| Proxy Chain | 0.5x | 2x | 1x | 0.5x | Blocks MEGACORP patching — keeps your damage |
| Brute Node | 0.5x | 0.5x | 2x | 1x | Attack machine — damages MEGACORP defenses |
| Sniffer | 1x | 0.5x | 0.5x | 2x | Recon machine — unlocks hacking power |

Auto-assign: ogni tipo parte sul task della sua specialità.

**Tier upgrade (v1 → v2 → v3)** per ogni macchina:

| Tier | Specialità | Secondarie | Costo |
|------|:----------:|:----------:|------:|
| v1 | 2.0x | 0.5x / 1.0x | — |
| v2 | 2.8x | 0.7x / 1.3x | $90,000 |
| v3 | 3.5x | 0.9x / 1.6x | $210,000 |

Balanced: 1.0x → 1.3x → 1.6x (tutto).

**4 task** — ogni macchina è assegnata a uno:

| Task | Funzione |
|------|----------|
| ⛏️ MINE | Genera $. Rate: `mineBase × typeMult` per secondo |
| 🧹 LAUNDER | Riduce il patching MEGACORP. Senza launder, il danno viene riparato |
| ⚔️ HACK | Infligge danno alla MEGACORP. Richiede SCAN (senza vulns = 0 danno) |
| 🔍 SCAN | Trova vulnerabilità. `hack_effectiveness = min(vulns × scanBonus, 1.0)` |

#### Meccanica MEGACORP

La MEGACORP è il boss della fase 3. Ha difese che crescono nel tempo. Il giocatore deve infliggere abbastanza danno da superarle.

**Parametri:**

| Parametro | Valore | Ruolo |
|-----------|--------|-------|
| HP iniziali | 3,000 | Difese di partenza |
| Hardening | +50/s | Le difese crescono ogni secondo (ticking clock) |
| Patching | 30% del danno/s | La MEGACORP ripara il 30% del danno accumulato ogni secondo |
| Launder reduction | 0.55 | Ogni punto launder riduce il patching del 55% |
| Hack base | 150 dmg/s | Danno base per macchina su HACK |
| Scan rate | 1.0 vuln/s | Vulnerabilità trovate per scanner per secondo |
| Scan bonus | 0.35 | 3 vulns → effectiveness 1.0 (cap) |
| Mine base | 4,000 $/s | Income per macchina su MINE |

**Formula per tick:**
1. Defenses += hardening
2. Per ogni macchina su MINE: money += mineBase × typeMult
3. Per ogni macchina su SCAN: vulns += scanRate × typeMult
4. hack_eff = min(vulns × scanBonus, 1.0)
5. Per ogni macchina su HACK: rawDmg += hackBase × typeMult × hack_eff
6. damage += rawDmg
7. launderPower = Σ (launderReduction × typeMult) per macchine su LAUNDER
8. repairRate = baseRepair × max(0, 1 - launderPower)
9. damage -= damage × repairRate
10. Se damage ≥ defenses → **BREACH**

**Gate obbligatori:**
- Senza SCAN → hack_eff = 0 → 0 danno → **FAIL**
- Senza LAUNDER → patching ripara 30%/s → il danno converge a un plateau → **FAIL**

**Tempo fase 3**: continuo reale (~120-150 secondi). Le barre avanzano in real-time. Il giocatore interviene ogni ~8-10 secondi (compra, upgrada, rialloca). ~18 click totali.

#### UI fase 3

**Fleet Manager** (monitor sinistro):
- Lista macchine: nome, tipo con emoji, tier (v1/v2/v3), task corrente
- Click su riga → seleziona macchina → aggiorna Machine Detail (monitor destro)
- Riga selezionata: bordo ciano + sfondo
- Bottone Buy: mostra costo prossimo slot, pulsazione ciano se affordable e < 3 macchine
- Counter: "Fleet 3/5"

**Machine Detail** (monitor destro, si accende al primo click):
- Header: nome + tipo + tier + purpose text
- Tabella moltiplicatori (4 task) con task attivo evidenziato
- Task picker: 4 bottoni per cambiare task
- Upgrade: bottone con costo + preview diff moltiplicatori. "MAX TIER" se v3
- Output corrente: stima contributo numerico ($/s, dmg/s, ecc.)

**Pannello MEGACORP** (dual bar):
- Barra progress con percentuale
- 🛡️ Defenses: X (+50/s) — il giocatore vede le difese crescere
- 🔧 Patching: -X/s (arancione) oppure BLOCKED (verde con launder sufficiente)
- Warning task mancanti: "🔍 No scanner — Hacking blocked", "🧹 No laundering — Patching active", "⚔️ No hackers assigned"
- Warning reassign: "⚠️ All upgrades purchased — reassign miners to HACK" quando il mining è inutile
- 💰 Wallet integrato

**Activity Feed** (monitor destro, sotto il detail):
- Log scrollante delle azioni macchine (flavour text per task)
- Cap 50 righe, ultime 10 visibili con opacity fade

**Tooltip** su tutti gli elementi interattivi: tipi nel menu buy, task nel detail, barra MEGACORP, bottone upgrade.

#### Breach
Quando damage ≥ defenses: animazione breach (barra lampeggia, "BREACH SUCCESSFUL", flash) → report finale.

### Fase 4 — Server room (📦 parcheggiata)
Twist post-megacorp: la "polizia" ti dà la caccia, devi difenderti. L'infrastruttura non è il premio, è il bunker. Detection diventa meccanica vera. Si progetta dopo che le fasi 1-3 funzionano. Teasing nel report: "⚠️ Phase 4: INCOMING TRACE — coming soon".

### Transizioni visive
Ogni transizione cambia la cornice del desktop.

| Transizione | Trigger | Cornice |
|-------------|---------|---------|
| Splash → Fase 1 | Enter | Laptop + tastiera |
| Fase 1 → Fase 2 | CPU ≥ i5 + RAM ≥ 16GB | Monitor singolo (pc-frame) |
| Fase 2 → Fase 3 | Rack Server ($150k) | Dual monitor (dual-frame) + splash mission briefing |
| Fase 3 → Report | Breach completato | Schermata piena |

---

## 11. Schermate

| Schermata | Cosa vedi | Stato |
|-----------|-----------|-------|
| **SPLASH** | Boot sequence fase 1 (typewriter), richiede Enter | `phase === 'splash'` |
| **DESKTOP** | Hub fasi 1-2: icone, finestre, miner | `phase === 'desktop'` |
| **HACKING** | Rhythm-hack attivo, timer giorno | `phase === 'hacking'` |
| **RIG/SHOP** | Overlay griglia upgrade | `showRig === true` |
| **SPLASH P3** | Boot rapido + mission briefing, richiede Enter | Transizione fase 2→3 |
| **PHASE 3** | Dual monitor: fleet manager, detail, MEGACORP | `phase === 'phase3'` |
| **REPORT** | Report completo + COPY + link form + teasing | `phase === 'report'` |

---

## 12. Fasi di Gioco (timing)

| Fase | Durata target | Cosa succede |
|------|---------------|-------------|
| 1. Laptop | ~2 min | MAIL/WEB/DNS, impari i tasti, compri pezzi, $50→$1k |
| 2. PC | ~4 min | Automazione (Decoder, Miner, Botnet), $1k→$170k |
| 3. Dual Monitor | ~2.5 min | Fleet management, MEGACORP breach, $170k→$1M+ |
| 4. Server room | TBD | Difesa (📦 parcheggiata) |

Totale fasi 1-3: **~8-10 minuti**. Il giocatore compra qualcosa ogni 10-15 secondi in ogni fase — mai "aspetto e basta".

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

- **Lingua**: inglese (unica per ora). Tutti i testi UI in inglese.
- **Futuro**: italiano come seconda lingua, switch button, i18n system. Parcheggiato.

---

## 15. Ticker / Newsfeed

Già implementato. Striscia news in basso, reagisce ai job completati. Template per tipo (mail/web/dns).

---

## 16. Detection

Fasi 1-3: solo **flavour** (testo nel ticker, barra cosmetica senza conseguenze).
Fase 4: diventa **meccanica vera** (countdown, difesa). Dettagli parcheggiati con la fase 4.

---

## 17. Ending / Report Card

Trigger: MEGACORP breach (damage ≥ defenses). Animazione breach (2-3s) → report.

### Report completo (schermata piena)

Include dati di TUTTE le fasi:

```
═══════════════════════════════════
       MEGACORP — BREACHED
═══════════════════════════════════

  Time: 8m 42s    Days: 25

  ── HACKING ──
  181✓ manual  90🤖 botnet  0✗ missed
  Earned: $240,388 (hack $66,742 + bot $173,646)

  ── BUILD ORDER ──
  Day 2:  🔗 Pipeline v1 ($1,500)
  Day 3:  🌐 HTTP Exploit Kit ($1,200)
  ...
  Day 13: 🖥️ Rack Server ($150,000)

  ── FLEET ──
  node-01  Balanced     v3  HACK
  node-02  GPU Cluster  v3  MINE
  node-03  Sniffer      v2  SCAN
  node-04  Brute Node   v3  HACK
  node-05  Proxy Chain  v1  LAUNDER

  MEGACORP Defenses: 8,250
  Total Damage:      8,312

  ⚠️ Phase 4: INCOMING TRACE — coming soon

  [PLAY AGAIN]  [COPY REPORT]
  📋 Help us improve — give feedback: [link]
═══════════════════════════════════
```

### COPY REPORT (testo per social/chat)

```
H4CK v0.3-alpha — MEGACORP BREACHED 🏴‍☠️
Time: 8m 42s | Days: 25
Hacks: 181✓ + 90🤖 | Earned: $240,388
Fleet: Balanced v3, GPU Cluster v3, Sniffer v2, Brute Node v3, Proxy Chain v1
Defenses: 8,250 | Damage: 8,312
Feedback: https://forms.gle/XXX
```

### Bottoni
- **PLAY AGAIN**: `location.reload()` — reset completo
- **COPY REPORT**: copia testo compatto in clipboard, mostra "COPIED!" per 1.5s
- **Link form**: `<a>` cliccabile al Google Form di feedback
