# Prompt: v2 — Shop → Rig a nodi (come v1)

## ⚠️ Come lavorare
Un punto alla volta, committa spesso. Questo è un refactoring UI grosso — testa visivamente ogni step.

## Obiettivo

Sostituire lo shop a lista ("darknet_market") con un **rig a nodi** stile v1. Ogni upgrade è un blocchetto visivo, collegato da linee ai prerequisiti. Il giocatore vede il suo rig crescere, non una lista della spesa.

Riferimento v1: `src/ui/rig.js` e `src/ui/rig-node.js` — griglia di nodi con categorie, tooltip al hover, stati visivi. Questa è l'esperienza da replicare in DOM.

## 1. Rinominare la finestra

Da `darknet_market` a `rig_upgrade` (o `rig`). È il tuo rig che si potenzia, non un negozio.

## 2. Layout a nodi DOM

Ogni upgrade è un **div blocchetto** con:
- Icona + nome corto (es. "🖥️ i3" o "🔓 Dec v1")
- Dimensione fissa (~120×60px), bordo arrotondato
- Cliccabile se comprabile

I nodi sono posizionati in un layout a grafo, NON in una lista. Usare CSS grid o posizionamento assoluto/relativo dentro un contenitore.

Schema posizioni (indicativo — adattare visivamente):

```
       [CPU]─────[RAM]
                   │
               [Decoder]──[Dec v2]──[Dec v3]
                   │
               [Crypto]──[Cry v2]──[Cry v3]
                   │
               [Botnet]

       [HTTP Kit]──[DNS Kit]
          │           │
        [VPN]     [Overclock]
       [VPN v2]   [OC v2]
```

Le **linee di collegamento** tra nodi mostrano i prerequisiti. Usare bordi CSS, pseudo-elementi, o un piccolo canvas/SVG overlay per le linee. L'importante è che siano visibili e comunichino "questo sblocca quello".

## 3. Tre stati visivi per nodo

| Stato | Aspetto | Interazione |
|---|---|---|
| **Disponibile** (can buy) | Bordo cyan #00e5ff, sfondo scuro, testo chiaro | Cliccabile, hover glow cyan |
| **Troppo caro** | Bordo grigio #555, prezzo rosso #ff4444 | Non cliccabile, tooltip attivo |
| **Owned** | Sfondo verde tenue, bordo verde #2a7a2a, testo verde | Non cliccabile, "acceso" |

## 4. Progressive disclosure — nodi appaiono gradualmente

I nodi **non esistono** nel DOM finché non sono visibili. Le regole:

- **Giorno 1**: solo CPU v1 e RAM v1 visibili
- **Quando compri un upgrade**: appaiono i nodi che lo richiedono come prerequisito (es. compri RAM v1 → appare Decoder v1)
- **Per giorno**: nuovi nodi appaiono secondo la regola `day` nell'upgrade data (giorno 2: Network e Decoder se non già visibili; giorno 3: VPN, OC, Crypto; giorno 4: Botnet)
- **Solo il livello successivo**: se non hai CPU v1, non vedi CPU v2. Quando compri v1, appare v2.

Combinare entrambe le regole: un nodo appare se (day <= giorno attuale) E (prerequisito comprato O non ha prerequisito). Questo fa sì che il rig cresca sia col tempo che con gli acquisti.

## 5. Tooltip al hover

Riusare il componente tooltip già creato (`src/v2/ui/tooltip.js`). Al hover su un nodo:
1. Icona + nome completo — in cyan
2. Costo — verde/rosso/grigio
3. Descrizione estesa (da `tooltipDesc`)
4. "Requires: X" se locked
5. "Unlocks: X" se sblocca qualcosa

## 6. Finestra più larga

La finestra rig è più larga della vecchia shop list — almeno 500-600px per contenere il grafo. Centrata nel desktop. L'altezza si adatta ai nodi visibili (cresce col tempo).

## 7. Wallet nel rig

Mostrare il saldo corrente in alto nella finestra rig (come v1): `$4,230` in verde. Il giocatore vede quanto ha senza uscire dal rig.

## 8. Pulizia

Rimuovere il vecchio codice shop a lista in `dom-shop.js` (o rinominarlo/sostituirlo). Le definizioni in `data/upgrades.js` restano — il rig legge da lì.

## Regole generali di coding
- **Max ~150 righe per file**. Target, non hard cap. Il rig potrebbe richiedere 2 file (layout + nodo).
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-v2-rig-nodes.md`) dopo aver completato tutto e committato.
