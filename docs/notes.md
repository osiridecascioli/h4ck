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

## Pipeline: combo diventa upgrade (2026-12-15)

> ✅ Decisione presa.

Il combo era gratis (sempre attivo). Diventa un upgrade acquistabile: **Pipeline** (🔗). 3 livelli: v1 cap x1.5 ($500, day 2), v2 cap x2.5 ($3,000), v3 cap x3.0 ($8,000). Senza Pipeline, niente combo.

Motivazione: aggiunge un upgrade al pool (direzione "più upgrade non meno"), crea un primo acquisto impattante al day 2 ($500 è il più economico dello shop), e dà un "prima/dopo" chiaro. Il costo totale ($11,500) è basso — non ritarda l'endgame.

Nome scelto "Pipeline" tra 4 opzioni (Exploit Chain, Script Queue, Pipeline, Payload Stack). Pipeline = chiaro, hacker, il flavour si scrive da solo.

---

## Bilanciamento: Miner nerf e VPN repricing (2026-12-15)

> ✅ Decisione presa.

**Miner nerfato** — i rate erano troppo alti. Con Miner v2 + OC v1 il desktop pagava più dell'hack, rendendo il rhythm-hack irrilevante dal giorno 7-8. Nuovi rate: v1=$100/s, v2=$300/s, v3=$750/s (dimezzati). Il Miner resta soddisfacente ma non sostituisce l'hack fino al late game.

**VPN repriced** — ai costi precedenti ($4k/$12k) non si ripagava mai. Nuovi costi: v1=$1,500, v2=$5,000. Ora si ripaga in 2-3 giorni. Diventa una scelta reale vs Decoder/CPU.

---

## Combo mancante — trovato nel playtest (2026-12-15)

> ✅ Implementato.

Il combo era descritto nel design.md ma MAI implementato nel codice. `state.dayHits` veniva incrementato ma non usato nel calcolo reward. Conseguenza: l'economia era ~2.3x più lenta del design. Un playtest reale (senza hint) ha richiesto 28 giorni e 11 minuti — il giocatore ha comprato TUTTI gli upgrade + Rack Server, nessuna scelta di build.

---

## Shop e scelta di build (2026-12-15)

> 🔲 Da risolvere.

Nel playtest v2 il giocatore ha comprato tutti gli upgrade in ordine lineare. Non sentiva di avere scelta. Nella v1 il RIG comunicava le alternative visivamente. Possibili cause: (1) lo shop v2 è una lista, non un albero, (2) senza combo il budget era abbondante, (3) nessun upgrade è mutuamente esclusivo. Da ritestare dopo combo implementato. Direzione futura: più upgrade che creano fork, non meno.

---

## Flavour text: direzione Cyberpunk? (2026-12-15)

> 🔲 Parcheggiato.

Considerazione di usare gergo Cyberpunk 2020/2077/Edgerunners per il flavour (daemon, ICE, netrunner). Implicazione: va applicato coerentemente ovunque. Per ora si usa testo neutro. Sessione di design dedicata al naming/tono in futuro.

---

## Fase 3: design base (2026-12-16)

> ✅ Direzione decisa. Dettagli numerici da definire.

### Concetto

La fase 3 cambia il gioco: da "upgradi il tuo PC" a "gestisci un'infrastruttura per abbattere la MEGACORP". Lo shop vende macchine intere, non componenti singoli. Il gameplay è supervisione con interventi (pattern UP), non frenetico né idle.

### 4 task, 2 assi paralleli

Ogni macchina è allocata a uno dei 4 task, organizzati in 2 assi:

| | Generatore | Moltiplicatore |
|---|---|---|
| **Soldi** | ⛏️ MINE (genera $) | 🧹 LAUNDER (moltiplica $/s) |
| **Attacco** | ⚔️ HACK (avanza barra MEGACORP) | 🔍 SCAN (trova vulnerabilità, moltiplica hack) |

La barra MEGACORP è ferma finché non allochi macchine a HACK. Il LAUNDER processa i soldi dal MINE — senza laundering, il denaro grezzo vale meno. Il giocatore bilancia costantemente tra i 2 assi e, dentro ogni asse, tra generatore e moltiplicatore.

5 macchine, 4 task → ogni allocazione è un tradeoff reale.

### Tipi di macchina

> ✅ 4 tipi, 1 specialista per task. Duplicati possibili.

| Tipo | MINE | LAUNDER | HACK | SCAN | Flavour |
|------|------|---------|------|------|---------|
| **GPU Cluster** | 2x | 1x | 0.5x | 0.5x | Pura potenza di calcolo |
| **Proxy Chain** | 0.5x | 2x | 1x | 0.5x | Strati di proxy, ricicla pulito |
| **Brute Node** | 0.5x | 0.5x | 2x | 1x | Brute-forcer, sfonda muri |
| **Sniffer** | 1x | 0.5x | 0.5x | 2x | Recon passivo, mappa la rete |

Node-01 (ex-PC fase 2) = 1x/1x/1x/1x, tuttofare.
Il giocatore compra Node-02 → 05 scegliendo il tipo. La scelta è quanti di ciascun tipo.

### Costi macchine

> ✅ Costo scala per slot, non per tipo. Tutti i tipi costano uguale allo stesso slot.

| Slot | Costo | Note |
|------|-------|------|
| Node-01 | FREE | Ex-PC fase 2, tuttofare 1x/1x/1x/1x |
| Node-02 | $75k | Primo acquisto fase 3 |
| Node-03 | $150k | |
| Node-04 | $300k | |
| Node-05 | $500k | Ultimo, quasi luxury |

Totale: **$1.025M**. Income base: 1 macchina su MINE ≈ $30k/giorno. Cadenza ~2-3 giorni per macchina, ma solo se tieni macchine su MINE. Spostare su SCAN/HACK rallenta gli acquisti → tensione vera tra "compro" e "attacco". Comprare tutte e 5 richiede troppo tempo, il giocatore deve scegliere la build.

### UI

```
┌─────────────────────────────────────────────────┐
│  [Fleet Manager]          [Miner]  [Hack Feed]  │
│  ┌───────────────────┐   ┌──────────────────┐   │
│  │ 🖥️ Node-01 [HACK] │   │ ⛏️ $2,340/s      │   │
│  │ 🖥️ Node-02 [MINE] │   │ (tutte le macch.)│   │
│  │ 🖥️ Node-03 [SCAN] │   └──────────────────┘   │
│  │ ────────────────── │   ┌──────────────────┐   │
│  │ [+ Buy Node]  $25k │   │ Hack Feed:       │   │
│  └───────────────────┘   │ 🤖 DNS_32 ✓ $4.2k│   │
│                           │ 🤖 WEB_77 ✓ $1.8k│   │
│  [MEGACORP ████░░ 62%]   │ 🤖 MAIL_12 ✓ $340│   │
│                           └──────────────────┘   │
└─────────────────────────────────────────────────┘
```

- **Fleet Manager**: centro della fase. Lista macchine, tipo, task, bottone compra.
- **Miner**: income aggregato di tutte le macchine in MINE.
- **Hack Feed**: log degli hack automatici (continuità visiva con fase 1-2, ma non li fai più a mano).
- **MEGACORP progress**: la barra obiettivo.

### Gate

Rack Server ($150k) = transizione da fase 2 a fase 3. Il PC della fase 2 diventa la prima macchina del fleet.

### Curva MEGACORP

> ✅ Direzione decisa. Numeri da validare col simulatore.

**MEGACORP reagisce**: ogni giorno che non la hacki, guadagna difese (+X HP/giorno). Non puoi accumulare per 10 giorni e poi sfondare — più aspetti, più è dura. Spinge ad hackerare presto e in parallelo, non in sequenza. Crea urgenza tematica (la MEGACORP non sta ferma) e build diverse.

⚠️ **Da comunicare al giocatore** — deve capire che la MEGACORP si fortifica. Serve un indicatore visivo chiaro (barra difese che sale, alert, colore che cambia).

Numeri base (da validare con simulatore):
- MEGACORP: **1000 HP** iniziali
- Fortifica: **+30 HP/giorno** dalla fase 3 in poi
- 1 macchina su HACK: **50 punti/giorno** (base)
- 1 macchina su SCAN: **1 vulnerabilità/giorno** → ogni vuln = +25% hack, cap x3.0 (8 vuln)
- 1 macchina su LAUNDER: **+50% rate MINE** totale, cap x3.0
- Income base MINE: **$30k/giorno** per macchina

**🔧 Simulatore fase 3 necessario** — `tools/simulate-phase3.py`, testa almeno 4-5 build diverse per verificare che: (1) nessuna build domina, (2) accumulare troppo è penalizzato dalla fortifica, (3) la fase dura ~12-15 giorni, (4) comprare tutte e 5 le macchine non è sempre la scelta giusta.

### Tempo fase 3: continuo, non a giorni (2026-12-16)

> ✅ Direzione presa (da validare con playtest).

In fase 1-2 il "giorno" è un hack window (10-20s di click frenetico). In fase 3 non hacki più — il gioco è supervisione con interventi puntuali (compra macchina, rialloca, guarda barre). Il "giorno" come hack window non ha senso.

Direzione: fase 3 è **tempo continuo reale**. Le barre (MINE, HACK, SCAN, MEGACORP) avanzano in real-time. Il giocatore interviene ogni ~15-20 secondi (1 click = compra o rialloca). ~15-20 click totali per la fase 3. Durata ~3-5 minuti reali. Totale gioco: ~10 minuti.

Il simulatore usa ancora "giorni" come tick discreti per praticità, ma nel gioco reale il tick è continuo.

### Meccaniche MEGACORP: scan gate + repair (2026-12-16)

> ✅ Parametri validati con simulatore. 391 combo stabili, 6 build viable, 2 FAIL.

**Problema originale**: il primo sweep (32M run) mostrava che brute_node dominava e LAUNDER era inutile. L'asse soldi/launder non funzionava — i soldi servono solo a comprare macchine, e i costi sono bassi. SCAN non era necessario (si poteva hackare senza).

**Redesign**: due nuove meccaniche rendono entrambi gli assi obbligatori:

1. **SCAN come gate**: `hack_effectiveness = min(vulns × scanBonus, 1.0)`. Con 0 vulns → 0 damage. Senza scanner, l'hack non fa niente. Non è un moltiplicatore, è un prerequisito.

2. **LAUNDER come anti-repair**: la MEGACORP rigenera `dmg × baseRepair × max(0, 1 - launder_power)` ogni tick. Senza launder, la MEGACORP ripara il 25% del danno accumulato ogni tick — il danno converge a un plateau e non breccia mai. Con launder sufficiente, repair scende a 0.

**Parametri validati**:

| Parametro | Valore | Ruolo |
|-----------|--------|-------|
| baseRepair | 0.25 | MEGACORP rigenera 25%/tick del danno accumulato |
| launderReduction | 0.55 | Ogni punto launder riduce repair del 55% |
| hackBase | 150 | Danno base per macchina hack |
| megacorp.hp | 1500 | HP iniziali |
| megacorp.fortify | 30 | +HP per tick (ticking clock) |
| scanBonus | 0.35 | 3 vulns → eff=1.0 (cap raggiunto) |
| scanRate | 1.0 | Vulns trovate per scanner per tick |
| mineBase | 25000 | $/tick per macchina mine |

**Build results** (rep=0.25, lred=0.55, hb=150, hp=1500, fort=30):

| Build | Composizione | Tick | Strategia |
|-------|-------------|:----:|-----------|
| mine>atk | GPU→Sniffer→Proxy→Brute | 10 | Investi prima, attacca dopo |
| rush | Sniffer→Brute→Proxy | 11 | Scan+hack subito, launder appena puoi |
| S+P+B | Sniffer→Proxy→Brute | 14 | Bilanciato |
| 2B+S+P | Sniffer→Proxy→2×Brute | 14 | Doppio hack late game |
| 3B+S | Sniffer→2×Brute→Proxy→(scan→hack) | 16 | Brute force, paga repair |
| 2S+B+P | 2×Sniffer→Brute→Proxy | 20 | Scan eccessivo |
| NoL | Sniffer→2×Brute (no proxy) | FAIL | Repair uccide tutto il danno |
| NoS | Proxy→Brute (no scan) | FAIL | 0 vulns = 0 damage |

**Insight chiave**:
- mine>atk è ottimale (10 tick) — "investi prima" è una strategia reale
- rush vs S+P+B: rush paga 5 tick di repair senza launder ma attacca prima (11 vs 14)
- 3B+S: 3 brute_node sembra forte ma i 7 tick di repair costano caro (16 tick)
- Scan satura veloce (3 vulns = cap), 2 scanner è spreco
- Range 10→20 tick = scelte significative

### Naming MEGACORP (2026-12-16)

> ✅ Decisione presa. No termini fantasy/GDR — tutto in gergo hacker.

| Interno (codice) | UI (giocatore) |
|-------------------|----------------|
| HP | Defenses |
| DMG / damage | Hacking (continuità con fase 1-2) |
| Repair | Patching |
| Fortify | Hardening |

### Transizione visiva fase 2 → fase 3 (2026-12-16)

> ✅ Direzione decisa.

- Le icone fase 2 (shop, miner, botnet, hack session, activity log, jobs) **spariscono** — non servono più.
- La cornice monitor / desktop **resta** — continuità visiva, il giocatore è ancora "al computer".
- Il wallet **resta visibile** — i soldi servono per comprare macchine.
- Appaiono: Fleet Manager (finestra), MEGACORP bar (elemento fisso).

### Da definire

- Animazione breach finale
- Come comunicare al giocatore la fortifica/hardening MEGACORP
- Come comunicare al giocatore che serve SCAN (gate) e LAUNDER (anti-patching)
- Onboarding fase 3: il giocatore non capisce cosa fare appena entra
- Mapping giorni simulatore → secondi reali per playtest

---

## Da ragionare

- **Detection**: solo flavour nelle fasi 1-3, meccanica vera in fase 4. Ma fase 4 è parcheggiata.
- **Fase 4 "polizia"**: nome, meccanica difensiva, come si chiude il gioco. Parcheggiata.
- **Categorie upgrade mancanti**: servono nuove categorie per fasi 2-3?
