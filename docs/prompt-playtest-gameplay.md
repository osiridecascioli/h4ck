# Prompt: Modifiche gameplay post-playtest

## 1. Day Job — job sempre disponibile

### Concetto
Ultimo job nella lista, sempre presente, non conta come slot Scanner. Valvola di sfogo per azioni in eccesso.

### Meccanica
- Costa 1 azione
- Reward fisso: $75
- NO combo (non incrementa né resetta)
- NO detection
- NO pattern — click e reward immediato (niente MEMORIZE/CHOOSE)
- Sempre disponibile, ripetibile nello stesso giorno
- Non può essere auto-hackato da Scripts

### UI
- Sempre in fondo alla lista job, separato da un gap o linea
- Colore distinto: grigio/spento, diverso dai job normali
- Nome: "Day Job" (non tradotto, è gergo di gioco)
- Mostra reward ($75) ma nessun tier

### Implementazione
- In `job-defs.js` (o dove si generano i job): aggiungere il Day Job come job speciale
- In `hack.js`: se il job è Day Job, skip diretto a reward senza pattern
- In `combo.js`: Day Job non tocca il combo
- In `render-jobs.js`: rendering distinto per il Day Job

### Config
Aggiungere in `game-config.json`:
```json
"dayJob": {
  "reward": 75,
  "actionCost": 1
}
```

## 2. IDLE con 0 azioni — niente DAY-END automatico

### Concetto
Dopo l'ultimo hack, tornare in IDLE con 0 azioni visibili. Il giocatore vede che ha finito e preme E quando è pronto. Il DAY-END non scatta mai automaticamente.

### Cosa cambiare
- In `hack.js` o `day.js`: dopo un hack, se `actionsLeft === 0`, tornare in IDLE invece di triggerare `showDayEnd`
- L'IDLE con 0 azioni mostra il messaggio di fine azioni (es. "Nessuna azione rimasta. [E] fine giorno")
- Il bottone "END DAY [E]" resta sempre visibile (già presente)
- Rimuovere qualsiasi logica che triggera `showDayEnd` automaticamente al termine delle azioni

### Attenzione
- Se il giocatore ha 0 azioni ma ci sono job con costo 0 (Day Job? No, costa 1). Verificare che non ci siano edge case.
- Il giocatore DEVE poter aprire RIG con 0 azioni (comprare upgrade prima di chiudere il giorno).

## 3. Redesign varianti tier

### Concetto
Ogni variante (mail, web, dns) ha un'identità/leva dominante costante attraverso i tier. Tier 1 tutto a 4 simboli. La difficoltà totale per tier è equivalente indipendentemente dalla variante.

### Identità varianti
- **mail**: più opzioni, ben distinte ("tante porte, le distingui")
- **web**: meno opzioni, ma swap di posizione ("poche porte, quale era?")
- **dns**: meno tempo ("corri")

### Tabella

| | Simboli | mail (opzioni, tipo) | web (opzioni, tipo) | dns (opzioni, tipo, tempo) |
|--|---------|---------------------|--------------------|-----------------------------|
| T1 | 4 | 3 opz, distinte, 3s | 2 opz, swap, 3s | 3 opz, distinte, 2.5s |
| T2 | 5 | 4 opz, distinte, 3s | 3 opz, swap, 3s | 3 opz, distinte, 2s |
| T3 | 5 | 4 opz, simili, 2.5s | 4 opz, swap, 2.5s | 4 opz, distinte, 1.5s |
| Finale | 6 | 5 opz, simili, 3s | 5 opz, swap, 3s | 5 opz, distinte, 2s |

### Config
Aggiornare `game-config.json` sezione `pattern.variants` per riflettere la nuova struttura. Servono varianti per tier, non solo per tipo:

```json
"variants": {
  "mail":  { "name": "mail_server",  "identity": "options" },
  "web":   { "name": "web_server",   "identity": "swap" },
  "dns":   { "name": "dns_server",   "identity": "speed" }
},
"tierVariants": {
  "1": { "symbols": 4, "mail": { "options": 3, "similar": false, "memorizeMs": 3000 },
                        "web":  { "options": 2, "swap": true,    "memorizeMs": 3000 },
                        "dns":  { "options": 3, "similar": false, "memorizeMs": 2500 } },
  "2": { "symbols": 5, "mail": { "options": 4, "similar": false, "memorizeMs": 3000 },
                        "web":  { "options": 3, "swap": true,    "memorizeMs": 3000 },
                        "dns":  { "options": 3, "similar": false, "memorizeMs": 2000 } },
  "3": { "symbols": 5, "mail": { "options": 4, "similar": true,  "memorizeMs": 2500 },
                        "web":  { "options": 4, "swap": true,    "memorizeMs": 2500 },
                        "dns":  { "options": 4, "similar": false, "memorizeMs": 1500 } }
}
```

### Pattern generation
- `swap: true` significa che le opzioni sbagliate sono generate scambiando posizioni di simboli nel pattern corretto (non sostituendo simboli)
- `similar: true` significa che le opzioni sbagliate differiscono di 1 solo simbolo
- `similar: false` significa opzioni più distinte (2+ simboli diversi)
- Il sistema di generazione pattern in `pattern.js` deve supportare la nuova leva `swap`

### Finale
Il finale resta multi-round con scaling proprio (già in config come `finale.rounds`). Aggiornare i round per usare 6 simboli e le identità delle varianti. Da decidere: il finale usa una variante fissa o casuale per round?

## Regole

- Modifiche incrementali: Day Job prima, poi IDLE 0 azioni, poi varianti tier
- Max 150 righe per file, spezza se necessario
- Test per ogni feature nuova
- Lancia i test dopo ogni modifica: `node --test 'test/*.test.js'`
- `git add -A`, commit con messaggio descrittivo, e push
