# Playtest #2 — Feedback

> Report: COMPLETATO al giorno 12, 41✓ 0✗ 0↷ (autosolve), detection 5/7, $53700 spesi.
> Con autosolve attivo — focus su flusso e bilanciamento, non difficoltà pattern.

---

## Lista punti

### 1. Day Job solo dal giorno 3+?
- Stato: ✅ DECISO → Day Job appare dal giorno 3
- Note: giorni 1-2 non servono azioni extra (1 azione/2 job, 2 azioni/3 job). Meno rumore nel tutorial.

### 2. RIG visibile in IDLE ma senza poter comprare
- Stato: DA DISCUTERE
- Note: durante IDLE si può fare Tab e vedere il RIG, ma non comprare (si compra solo a fine giorno?). Da capire come non frustrare — schermata "nuova" con upgrade? O semplicemente mostrare i prezzi in grigio?

### 3. Web al giorno 3: 2 opzioni — corretto coi nuovi tier?
- Stato: DA VERIFICARE
- Note: web T1 con nuove varianti ha `options: 2, swap: true`. Corretto per design.

### 4. T2 vs 2xT1: il conto torna col combo?
- Stato: DA VERIFICARE
- Note: T2 costa 2 azioni = rinunci a 2 T1. A livello di reward base è OK, ma col moltiplicatore combo i 2 T1 potrebbero rendere di più (x1.0 + x1.5 = 2.5x base, vs T2 a x1.0). Serve verifica matematica.

### 5. Job: ordinarli nel pool?
- Stato: DA DISCUTERE
- Note: i job sono generati random. Ordinarli per tier? Per reward? Per tipologia? O lasciare random?

### 6. Con acquisto oculato, giorno 7: 7 azioni e 6 job
- Stato: NOTA
- Note: sembra onesto. Autosolve = 0 errori = economia ideale. Con errori reali sarebbe più stretto.

### 7. Rettangoli azioni: da 5+ non si contano a occhio
- Stato: DA DISCUTERE
- Note: aggiungere numero tra parentesi da N+ in poi. Soglia suggerita: 5 o 6.

### 8. Overclock v2: testo e funzione non chiari
- Stato: DA DISCUTERE
- Note: da verificare cosa dice il tooltip e se comunica bene l'effetto.

### 9. Tasti job: label dice 1-4 ma funzionano anche 5+
- Stato: DA FIXARE
- Note: il testo "JOBS [1-4]" è sbagliato, deve essere dinamico in base al numero di job. Es. "JOBS [1-7]".

### 10. Tasti upgrade: più di 9 upgrade, servono frecce
- Stato: DA DISCUTERE
- Note: con 21 upgrade i tasti 1-9 non bastano. Navigazione con frecce nella schermata RIG.

### 11. Megacorp: "tutte le azioni" ma 1 o 7 è uguale
- Stato: DA DISCUTERE
- Note: se ti rimane 1 azione o 7, stesso risultato. Serve: soglia minima di entrata, oppure bonus per azioni extra, oppure botta di detection. Da ragionare dopo.

### 12. Megacorp: voglio che dia una botta di DET
- Stato: DA DISCUTERE
- Note: il finale dovrebbe avere un costo di detection, non solo azioni. Ragionare dopo.

### 13. BUG: Megacorp errore rimanda a MEMORIZE invece di finire il giorno
- Stato: 🐛 BUG
- Note: se sbagli durante il finale multi-round, ti rimanda alla fase MEMORIZE del round successivo invece di terminare. Inoltre nel report non conta come hack fallito.

### 14. Detection: la YOLO nel simulatore muore ma nel gioco arrivo al giorno 12
- Stato: DA VERIFICARE
- Note: la detection non sembra salire abbastanza. Verificare che i growthDays nel config corrispondano alla logica nel codice. Con 0 errori (autosolve) la detection sale solo di 1 ogni 2 giorni: 0,0,1,1,2,2,3,3,4,4,5 al giorno 13. Con det max 7, serve giorno 15 per morire senza VPN.

### 15. Schermata GAME-OVER: "ricarica per ricominciare" obsoleta
- Stato: DA FIXARE
- Note: ora c'è il pulsante restart, la scritta vecchia va rimossa.

### 16. BUG: report mostra "HACK_RIG v0.1" fisso invece della versione vera
- Stato: 🐛 BUG
- Note: esiste `src/version.js` con la versione. Il report clipboard deve importarlo e usarlo.
