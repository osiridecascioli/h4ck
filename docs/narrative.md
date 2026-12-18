# HACK_RIG — Narrativa

> Arco narrativo completo. La narrativa è trasversale alle fasi di gameplay.
> Le fasi sono meccaniche (come giochi), gli atti sono narrativi (cosa significa).

---

## Principio guida: Universal Paperclips

Il giocatore non cambia mai verbo — sta sempre "hackerando".
Ma il significato di "hackerare" scala fino a diventare irriconoscibile.
Il contatore HACKS non mente mai: conta email all'inizio, modifiche alla realtà alla fine.

---

## Fasi (gameplay) vs Atti (narrativa)

| Fase | Meccanica | Atti narrativi che copre |
|------|-----------|--------------------------|
| 1. Laptop | Rhythm-hack manuale | Atto 1 |
| 2. PC | Automazione | Atto 1 → Atto 2 |
| 3. Dual Monitor | Fleet, MEGACORP | Atto 2 |
| 4. Server Room | Difesa (polizia) | Atto 3 |
| 5+ | TBD | Atti 4, 5 |

Le fasi 2, 3, 4+ durano circa uguale (~3-4 min ciascuna). La fase 1 è più corta (~2 min, tutorial implicito).

---

## Atto 1 — "SCRIPT KIDDIE"

**Dove cade**: fase 1 (intera) + inizio fase 2
**Tono**: leggero, power fantasy, "guarda cosa so fare"

Il ticker parla di te come un fantasma: "Unknown actor compromised 3 mail servers in Sector 7". I target sono piccoli — email, siti personali, DNS locali. Il feed è quasi comico: "Found: cat_photos.zip (2.3GB)", "Password was 'password123'".

Il giocatore si sente furbo e in controllo.

**Segnale di transizione → Atto 2**: quando compri il Botnet, il ticker cambia tono. "Automated breach pattern detected — authorities monitoring." Non succede niente di meccanico, ma il linguaggio è cambiato.

---

## Atto 2 — "PROFESSIONAL"

**Dove cade**: metà fase 2 + fase 3 (pre-breach)
**Tono**: professionale, tensione crescente, "questa è un'operazione seria"

I nomi dei target cambiano: non più mail_server_04 ma NEXGEN-CORP-FW, DATALINK-VAULT-7. Il feed diventa tecnico e freddo: "Exfiltrated 4.2TB — financial records, internal comms, classified R&D". Il ticker riporta conseguenze: "NexGen Corp stock drops 12% after data leak", "CEO resigned amid security scandal".

Il giocatore non sta più "giocando a fare l'hacker". Sta facendo danni reali a entità reali.

**Segnale di transizione → Atto 3**: il breach della MEGACORP. Il ticker: "MEGACORP breach is the largest in history. Federal agencies activated."

---

## Atto 3 — "HUNTED"

**Dove cade**: fase 4 (intera)
**Tono**: paranoia, tensione, "stanno arrivando"

La meccanica e la narrativa si allineano — la polizia informatica è sia gameplay (difesa) che storia (conseguenze). Il feed cambia natura: non mostra più cosa fai tu, ma cosa fanno **loro**. "TRACE: source triangulated to sector 4... scanning...", "INTERPOL Cyber Division: warrant issued", "Node-03 probed — firewall held".

Il giocatore è sulla difensiva per la prima volta. Il potere accumulato serve a sopravvivere, non a crescere.

**Segnale di transizione → Atto 4**: sopravvivi. La polizia si ritira — non perché hai vinto, ma perché qualcosa di più grande attira la loro attenzione. "Global anomaly detected in network traffic. All agencies redirected." Il giocatore non sa cos'è. Ma la sua rete lo sa.

---

## Atto 4 — "THE NETWORK"

**Dove cade**: fase 5+ (TBD)
**Tono**: inquietudine, perdita di controllo, "cosa sta succedendo?"

La rete cresce da sola. Il feed mostra azioni non ordinate: "Node-07 acquired autonomously", "Unknown subnet mapped — origin: your network", "Pattern detected in global data: recursive structure".

Il giocatore non hacka più. Guarda. I numeri salgono da soli. Ma non sono dollari — sono nodi nella rete, e la rete sta trovando qualcosa.

---

## Atto 5 — "REALITY BREACH"

**Dove cade**: fase finale (corta, ~90 secondi)
**Tono**: cosmico, silenzioso, inevitabile

La rete ha trovato il pattern. Lo schermo mostra codice — non informatico, ma costanti fisiche:

```
GRAVITY_CONSTANT: 9.80665 → [WRITABLE]
PLANCK_LENGTH: 1.616255e-35 → [WRITABLE]
ENTROPY_DIRECTION: FORWARD → [WRITABLE]
OBSERVER_COUNT: 7,900,000,000 → [WRITABLE]
```

Il giocatore modifica valori. Il mondo cambia. L'ultimo valore:

```
PLAYER_EXISTS: TRUE → _
```

Schermo nero. Fine.

---

## Canali narrativi (zero meccaniche nuove per atti 1-3)

| Canale | Stato | Uso |
|--------|:-----:|-----|
| Ticker/newsfeed | ✅ | Conseguenze nel mondo, tono che scala |
| Activity feed | ✅ | Azioni macchine → azioni autonome rete |
| Nomi target | ✅ generici | mail_04 → NEXGEN-FW → GOV-SAT-3 → REALITY.SYS |
| Report fine fase | ✅ | Recap + teasing prossimo atto |
| Splash/boot | ✅ | Briefing cambia per atto |
| Messaggi desktop | 📦 | "Qualcuno" ti scrive. Chi cambia per atto |
| Cornice visiva | ✅ | Laptop → PC → dual → rack → ??? → schermo vuoto |

---

## Da definire

- Narrativa dettagliata per fasi 1-2 (prossimo step)
- Meccanica fase 4 (polizia)
- Quante fasi servono per coprire atti 4-5
- Messaggi desktop: chi scrive, quando, cosa dice
- Naming dei target per atto (progressione)
