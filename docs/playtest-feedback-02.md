# Playtest #2 — Feedback

> Report: COMPLETATO al giorno 12, 41✓ 0✗ 0↷ (autosolve), detection 5/7, $53700 spesi.
> Con autosolve attivo — focus su flusso e bilanciamento, non difficoltà pattern.

---

## Lista punti

### 1. Day Job solo dal giorno 3+?
- Stato: ✅ DECISO → Day Job appare dal giorno 3
- Note: giorni 1-2 non servono azioni extra (1 azione/2 job, 2 azioni/3 job). Meno rumore nel tutorial.

### 2. RIG visibile in IDLE ma senza poter comprare
- Stato: ✅ DECISO → due modalità RIG
- Note: **IDLE**: Tab mostra il tuo rig — solo upgrade posseduti, niente prezzi, niente tasti acquisto. È il tuo PC. **DAY-END**: Tab mostra il negozio — prezzi, stati comprabile/troppo caro, tasti acquisto. Si compra solo qui. Ispirazione: Berry Bury Berry. Due render diversi della stessa schermata.

### 3. Web al giorno 3: 2 opzioni — corretto coi nuovi tier?
- Stato: ✅ CORRETTO
- Note: web T1 = 2 opzioni con swap, come da design. Aggiornare checklist: dal giorno 3+ il numero opzioni dipende dalla variante (mail=3, web=2, dns=3), non è fisso.

### 4. T2 vs 2xT1: il conto torna col combo?
- Stato: ✅ VERIFICATO — bilanciamento sano
- Note: con 7 azioni, T1 prima + tier alti dopo è la strategia ottimale (combo x3.0 su T3 = $28.5k da un singolo hack). I tier alti rendono molto di più ma il rischio è proporzionale. L'ordine conta: stessa composizione in ordine diverso cambia il totale del 50%+. Il combo premia "buildo sicuro poi incasso grosso".

### 5. Job: ordinarli nel pool?
- Stato: ✅ DECISO → ordinare per reward decrescente
- Note: aiuta la lettura, ordina anche dentro lo stesso tier, resta organico. Il Day Job resta sempre in fondo (separato).

### 6. Con acquisto oculato, giorno 7: 7 azioni e 6 job
- Stato: NOTA
- Note: sembra onesto. Autosolve = 0 errori = economia ideale. Con errori reali sarebbe più stretto.

### 7. Rettangoli azioni: da 5+ non si contano a occhio
- Stato: ✅ DECISO → aggiungere numero accanto ai quadratini da 5+
- Note: tipo `■■■■■□□ 5/7`. Sotto 5 i quadratini bastano da soli.

### 8. Overclock v2: testo e funzione non chiari
- Stato: ✅ DECISO → OC v2 = altro +0.5 combo (come v1)
- Note: il vecchio OC v2 (x4.0 solo a 5+ hack) era inutile per il 90% delle partite. Nuovo OC v2: +0.5 combo, identico a v1. Combo con entrambi: [2.0, 2.5, 3.0, 3.5, 4.0]. Utile sempre, "1 nome = 1 funzione". Da aggiornare config, upgrade-defs, i18n.

### 9. Tasti job: label dice 1-4 ma funzionano anche 5+
- Stato: ✅ DECISO → header dinamico "JOBS [1-{n}]"
- Note: n = numero di job nel pool (escluso Day Job).

### 10. Tasti upgrade: più di 9 upgrade, servono frecce
- Stato: ✅ DECISO → frecce per navigare nella RIG
- Note: su/giù per spostarsi tra nodi, sinistra/destra per cambiare categoria, Invio per comprare. Rimuovere tasti 1-9 dalla RIG.

### 11. Megacorp: "tutte le azioni" ma 1 o 7 è uguale
- Stato: 🔜 RIMANDATO
- Note: se ti rimane 1 azione o 7, stesso risultato. Serve: soglia minima di entrata, oppure bonus per azioni extra, oppure botta di detection. Da ragionare dopo.

### 12. Megacorp: voglio che dia una botta di DET
- Stato: 🔜 RIMANDATO
- Note: il finale dovrebbe avere un costo di detection, non solo azioni. Ragionare dopo.

### 13. BUG: Megacorp errore rimanda a MEMORIZE invece di finire il giorno
- Stato: 🐛 BUG — già segnalato, non ancora fixato
- Note: se sbagli durante il finale multi-round, ti rimanda alla fase MEMORIZE del round successivo invece di terminare. Inoltre nel report non conta come hack fallito. Da ri-segnalare alla sessione di coding.

### 14. Detection: progressione accelerata
- Stato: ✅ DECISO → detection cresce in modo accelerato
- Note: nuova progressione: giorno 3(+1), 5(+1), 7(+1), 9(+2), 11(+2), 13(+3), 15(+4). Senza VPN/Proxy muori al giorno 11, la corp appare al 12 — devi investire in difesa. Config cambia da array `growthDays` a oggetto `growth: {"3": 1, "5": 1, ...}`. Messaggio DAY-END deve mostrare l'importo corretto ("+2 DETECTION" ecc). Da tarare col playtest.

### 15. Schermata GAME-OVER/REPORT: cleanup
- Stato: DA FIXARE
- Note: REPORT (vittoria): rimuovere scritta "ricarica per ricominciare", aggiungere pulsante restart (manca, c'è solo in game over fallimentare). GAME-OVER (sconfitta): il pulsante c'è già, rimuovere solo la scritta obsoleta.

### 16. BUG: report mostra "HACK_RIG v0.1" fisso invece della versione vera
- Stato: 🐛 BUG — fix da una riga
- Note: esiste `src/version.js` con la versione. Il report clipboard deve importare `VERSION` da lì e usarlo.
