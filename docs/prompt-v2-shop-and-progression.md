# Prompt: v2 — Shop, upgrade, progressione completa

## ⚠️ Come lavorare

Questo è un prompt grosso. Lavora a step, committa spesso. Ordine suggerito:
1. Sistema job random + tier + reward scaling
2. Shop (finestra desktop)
3. Upgrade: CPU, RAM, Network (web/dns access)
4. Upgrade: Macro (bot assist)
5. Upgrade: Cryptominer (passive income)
6. Visual trigger laptop → PC
7. Icona jobs sul desktop

## 1. Sistema job — estrazione random con tier

I job non si scelgono: vengono **estratti random** dal pool sbloccato. Ogni hack completato genera un nuovo job random.

**Tier e reward:**

| Job | Simboli | Tempo | Reward |
|-----|---------|-------|--------|
| MAIL T1 | 1 | ~1s | $50 |
| MAIL T2 | 2 | ~2s | $200 |
| WEB (2 sym) | 2 | ~2s | $350 |
| WEB (3 sym) | 3 | ~3s | $600 |
| DNS (3 sym) | 3 | ~3s | $700 |
| DNS (4 sym) | 4 | ~4s | $1,000 |

- Giorno 1: pool = {MAIL T1}
- Giorno 2: pool = {MAIL T1, MAIL T2}
- Dopo acquisto "Web access": pool += {WEB} (50% 2-sym, 50% 3-sym)
- Dopo acquisto "DNS access": pool += {DNS} (50% 3-sym, 50% 4-sym)

Estrazione a probabilità uguale tra i tipi nel pool.

**Nome job nella barra titolo di hack_session:**
Ogni hack completato cambia il nome del server: `MAIL_SERVER_{random 01-99}`, `WEB_SERVER_{random 01-99}`, `DNS_SERVER_{random 01-99}`. Non è sempre lo stesso.

## 2. Shop — finestra desktop

L'icona **shop** compare sul desktop a fine giorno 2. Cliccandola si apre una finestra `darknet_market` (o `shop`, decidi il nome più figo).

La finestra mostra una lista di upgrade acquistabili:
- Nome, descrizione breve (1 riga), prezzo
- Se il giocatore ha abbastanza soldi: comprabile (click per comprare, suono acquisto)
- Se non ha abbastanza: visibile ma grayed out col prezzo in rosso
- Upgrade già comprati: segnati come OWNED
- Upgrade con prerequisiti non soddisfatti: mostrano il prerequisito (es. "Requires: CPU i5")

La finestra shop è trascinabile, chiudibile con X, riapribile dall'icona.

## 3. Lista upgrade completa

### Hardware

**CPU** (più tempo per giorno):
| Livello | Nome | Costo | Effetto |
|---------|------|-------|---------|
| Base | CPU i3 | (già incluso) | 10s/giorno |
| 1 | CPU i5 | $2,500 | 13s/giorno |
| 2 | CPU i7 | $8,000 | 16s/giorno |
| 3 | Xeon | $25,000 | 20s/giorno |

**RAM** (prerequisito per automazione):
| Livello | Nome | Costo | Effetto |
|---------|------|-------|---------|
| Base | 4GB | (già incluso) | — |
| 1 | 8GB | $1,000 | Prerequisito per Macro v1 |
| 2 | 16GB | $5,000 | Prerequisito per Cryptominer |
| 3 | 64GB | $18,000 | Prerequisito per Botnet |

### Network (sblocca job)

| Upgrade | Costo | Effetto |
|---------|-------|---------|
| Web access | $1,200 | Sblocca job WEB nel pool |
| DNS access | $3,000 | Sblocca job DNS nel pool |

### Software

**Macro** (bot assist durante l'hack):
| Livello | Costo | Prerequisito | Effetto |
|---------|-------|-------------|---------|
| v1 | $1,500 | RAM 8GB | Durante l'hack, preme 1 simbolo per te ogni 3 secondi |
| v2 | $6,000 | RAM 16GB | Preme 1 simbolo ogni 2 secondi |
| v3 | $20,000 | RAM 64GB | Preme 1 simbolo ogni 1 secondo |

**Cryptominer** (passive income sul desktop):
| Livello | Costo | Prerequisito | Effetto |
|---------|-------|-------------|---------|
| v1 | $2,500 | RAM 16GB | Guadagna $50/secondo sul desktop (anche senza hack) |
| v2 | $10,000 | — | $150/secondo |
| v3 | $30,000 | — | $400/secondo |

**Botnet** (full auto-hack):
| Livello | Costo | Prerequisito | Effetto |
|---------|-------|-------------|---------|
| v1 | $15,000 | RAM 64GB | L'hack si gioca da solo — la finestra si apre, i bottoni si premono automaticamente |

**VPN** (bonus reward):
| Livello | Costo | Effetto |
|---------|-------|---------|
| v1 | $4,000 | Reward +20% su tutti gli hack |
| v2 | $12,000 | Reward +40% |

**Decoder** (meno simboli):
| Livello | Costo | Effetto |
|---------|-------|---------|
| v1 | $3,500 | -1 simbolo per hack (minimo 1) |

**Overclock** (velocità automazione):
| Livello | Costo | Effetto |
|---------|-------|---------|
| v1 | $7,000 | Macro e Cryptominer 50% più veloci |
| v2 | $22,000 | 100% più veloci |

## 4. Visual trigger: laptop → PC

Quando il giocatore ha **CPU ≥ i5 E RAM ≥ 8GB**, il desktop cambia aspetto da laptop a PC. Non è un acquisto separato — succede automaticamente. Il frame del laptop diventa un frame di monitor desktop. Il giocatore vede il cambiamento e capisce di essere cresciuto.

(PC multipli e Server room: implementazione futura, non in questo prompt.)

## 5. Icona jobs sul desktop

Un'icona **jobs** (o **targets**) sul desktop, cliccabile. Apre una piccola finestra che mostra i job attualmente sbloccati con i reward possibili:

```
AVAILABLE JOBS
──────────────
✉ MAIL T1    1 sym    $50
✉ MAIL T2    2 sym    $200
🌐 WEB       2-3 sym  $350-600
```

Si aggiorna quando il giocatore sblocca nuovi tipi. Dà un obiettivo chiaro ("se sblocco DNS guadagno $1000 per hack").

## 6. Macro — comportamento visivo

Quando il giocatore ha Macro attivo e apre l'hack:
- Il bot preme simboli automaticamente (ogni N secondi, in base al livello)
- Visivamente: il bottone corretto si illumina e si "preme" da solo
- Il reward va al giocatore normalmente
- Il giocatore può continuare a premere simboli anche lui — bot e giocatore lavorano insieme

## 7. Cryptominer — comportamento visivo

Quando il giocatore ha Cryptominer:
- Sul desktop compare una nuova finestra `cryptominer` che mostra $/s e un contatore che sale
- I soldi si aggiungono al wallet in tempo reale
- La finestra ha testo che scorre (tipo exploit_runner ma con hash/mining flavor):
  ```
  mining block #44201... 
  hash: 0x00000a3f2... FOUND
  reward: $50
  mining block #44202...
  ```

## 8. Fix: activity-log height

Activity-log: impostare height a 350px.

## Regole generali di coding

- **Max ~150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-v2-shop-and-progression.md`) dopo aver completato tutto e committato.
