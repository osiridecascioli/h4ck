# Playtest #1 — Feedback

> Report: COMPLETATO al giorno 12, 33✓ 2✗ 0↷, detection 4/17, quasi tutti gli upgrade comprati.

---

## Lista punti

### 1. "Target" come termine è poco cool
- Stato: ✅ DECISO → rinominare in **Job**
- Note: universale, non serve spiegarlo, scala con la narrativa. Rename globale (come skill-tree → rig). Prompt da preparare.

### 2. Con 5 simboli sono troppo attaccati visivamente
- Stato: ✅ DECISO → fix padding nel contenitore del pattern
- Note: i simboli sono attaccati al bordo destro del rettangolo che li contiene. Serve più margine interno (padding) nel box, non gap tra simboli.

### 3. Progressione CPU e RAM non è realistica
- Stato: ✅ DECISO
- Note: CPU → **Decoder** (tool di decrittazione, lo sostituisci con versioni migliori: Decoder v2/v3/v4). RAM resta RAM ma con GB reali (16GB/32GB/64GB — aggiungi stick, cumulativo). CPU come nome resta libera per meccaniche future (mining, brute force). Rename globale da preparare.

### 4. Azioni in eccesso — tra giorno 3 e 4 aveva 5 azioni e 4 target
- Stato: ✅ DECISO → riordinare sblocco categorie
- Note: RAM si sbloccava prima di Scanner, 2 giorni di azioni sprecate. Nuovo ordine: Decoder(2), Scanner(3), RAM(4), Scripts(5). Resto invariato (VPN 6, Exploit 7, Overclock 8, Proxy 9). Modifica in game-config.json.

### 5. Scripts v1 e v2 hanno effetti differenti — violazione regola "1 nome = 1 funzione"
- Stato: ✅ NON È UN BUG — fix testo
- Note: la meccanica regge (stesso asse: qualità dell'auto-hack). Il problema era che il testo/tooltip non comunicava bene la progressione. Da migliorare le descrizioni nell'i18n.

### 6. Schermata IDLE: mostrare il bonus attivo (auto-hack, combo?)
- Stato: ✅ DECISO → label "auto-hacked" nel rettangolo del job
- Note: l'auto-hack NON genera combo (avviene a inizio giorno). Il feedback è già nel job stesso — assicurarsi che la scritta di stato auto-hack sia visibile nel box del job. Nota: pensare a una finestra di gioco più grande in futuro per avere spazio per info aggiuntive.

### 7. Azioni buttate con auto-hack: 5 azioni, 1 auto-hack, 4 target = 2 azioni perse
- Stato: ✅ DECISO → aggiungere "Day Job"
- Note: ultimo job nella lista, sempre presente, non conta come slot Scanner. Costa 1 azione, reward basso ($50-100), no combo, no detection, no pattern (click e via). Colore distinto (grigio/spento). Ispirazione: Android Netrunner LCG. Risolve azioni sprecate senza punire il giocatore. Da aggiungere al design doc e preparare prompt.

### 8. Prima detection deve coincidere con possibilità di acquisto Proxy/VPN
- Stato: ✅ DECISO → VPN prima di Scripts
- Note: nuovo ordine: Decoder(2), Scanner(3), RAM(4), **VPN(5)**, Scripts(6), Exploit(7), Overclock(8), Proxy(9). VPN arriva 2 giorni dopo la prima detection (giorno 3). Da verificare col playtest se 1 giorno senza contromisure è frustrante o crea tensione giusta.

### 9. Auto-hack: prende sempre il primo target? Sempre tier 1? Anche quando c'è la corp?
- Stato: ✅ VERIFICATO — comportamento corretto
- Note: auto-hack prende solo tier 1, solo status "available", scorre dall'alto. Non tocca tier 2/3 né la corp. Design sano, non serve spiegarlo al giocatore.

### 10. Differenza tra web e mail non chiara
- Stato: 🔜 DA APPROFONDIRE
- Note: mail e web hanno stesso tempo (3s), stessi simboli (4), stesse opzioni (3). Unica differenza: web ha `similar: true` (opzioni differiscono di 1 simbolo). Da fare: test soggettivo di difficoltà percepita a parità di simboli (mail vs web vs dns). Capire se la differenza è percepibile e se serve comunicarla o ribilanciarla.

### 11. Schermata finale "SYSTEM COMPROMISED" poco epica
- Stato: ✅ DECISO → cambiare titolo
- Note: "compromised" è tecnico ma poco epico. Candidati: "MEGACORP BREACHED", "SYSTEM BREACHED", "MEGACORP NETWORK ONLINE". Da scegliere, anche in base a come suona nella report card.

### 12. Versione nel report: non è v0.1, va la versione vera
- Stato: ✅ GIÀ FATTO — esiste `src/version.js`, usato in render.js. Verificare che il report clipboard lo usi.

### 13. Il nome "HACK_RIG" — perché? Forse h4ck?
- Stato: 🔜 RIMANDATO — nome provvisorio ok per ora
- Note: HACK_RIG era nome di lavoro descrittivo (hack + rig). Decisione finale dipende dalla direzione (idle vs sfida). Da decidere dopo i playtest con gli amici.

### 14. Passaggio fine azioni → fine giornata è spiazzante
- Stato: ✅ DECISO → tornare in IDLE con 0 azioni
- Note: dopo l'ultimo hack, tornare in IDLE con 0 azioni visibili. Il giocatore vede che ha finito e preme E quando è pronto. Niente DAY-END automatico. Prompt da preparare.

### 15. Prezzi da ritarare — comprato quasi tutto
- Stato: ✅ CONFERMATO — ribilanciamento necessario
- Note: 20/21 upgrade comprati, $84,800 spesi su $89,600 totali (94.6%). Nessuna scelta di build, nessuna rinuncia, nessun motivo per rigiocare. "Ho fatto la spesa, non una build." Fix numerico col simulatore, da fare DOPO tutti gli altri punti perché riordino categorie, Day Job e dns fuori tier 1 cambiano l'economia.

### 16. Report: aggiungere quanto hanno pagato per ogni upgrade
- Stato: ✅ DECISO → aggiungere giorno di acquisto e costo per ogni upgrade nel report
- Note: tracciare in state quando ogni upgrade viene comprato (giorno + costo). Nel report clipboard: lista "Decoder v2 (day 2, $900), RAM 16GB (day 3, $1200), ..." — utile per simulatore e bilanciamento.

### 17. Report: mancano i job scelti
- Stato: ✅ DECISO → tracciare ogni hack nel report clipboard
- Note: per ogni hack: giorno, job (nome + tier), esito (✓/✗/↷). Mostra pattern di scelta del giocatore (preferenza tier, preferenza variante). Tracciare in state, mostrare nel report clipboard.

### 18. 5 simboli è infinitamente più difficile di 4 — non è range tier 1
- Stato: ✅ DECISO → redesign varianti per tier
- Note: tier 1 tutto a 4 simboli. Ogni variante ha identità/leva dominante costante attraverso i tier:
  - **mail**: più opzioni, ben distinte ("tante porte, le distingui")
  - **web**: meno opzioni, swap posizione ("poche porte, quale era?")
  - **dns**: meno tempo ("corri")
  Scaling: T1=4 simboli, T2=5 simboli, T3=5 simboli (leve più strette), Finale=6 simboli.
  Da tarare con playtest. Config da aggiornare in game-config.json.

### 19. Al terzo giorno si può già comprare l'ultimo livello di qualcosa — 3 livelli sono troppi o qualcosa non va
- Stato: ✅ DIPENDENZA punto 15 — si risolve col ribilanciamento prezzi
- Note: sintomo dello stesso problema: economia troppo generosa. Annotato al giorno 3, confermato a fine run.

### 20. BUG: tutorial progressivo non funziona
- Stato: 🐛 BUG — da fixare
- Note: `game-config.json` ha `actionsPerDay: {"1": 1, "2": 2, "default": 3}` e `targetsPerDay: {"1": 2, "2": 3, "default": 4}` ma il codice usa sempre `default`. Giorno 1 mostra 3 azioni e 4 job invece di 1 azione e 2 job. Il bug è in `game.js` (righe 20-21, 73-74) e probabilmente in `day.js` riga 70. Il codice deve fare lookup per giorno: `actionsPerDay[state.day] ?? actionsPerDay.default`.

### 21. BUG: giorno 1 mostra 3 opzioni invece di 2 (tutorial override mancante)
- Stato: 🐛 BUG — da fixare
- Note: il tutorial dice giorno 1 = 2 opzioni, giorno 2 = 3, dal 3+ = dalla variante. Ma il codice usa sempre le opzioni della variante. Fix: aggiungere `optionsPerDay: {"1": 2, "2": 3, "default": null}` al config, e in pattern generation fare `Math.min(variant.options, tutorialCap)` quando il cap esiste. Una riga.

### 23. Conferma fine giorno con azioni rimaste (1 sola volta)
- Stato: 🔜 FUTURO
- Note: se premi E con azioni ancora disponibili, mostrare UNA sola volta in tutta la partita: "Hai ancora N azioni. Sicuro? Puoi fare N Day Job." Dopo la prima volta, non chiedere più — il giocatore ha capito. Flag `state.shownEndDayWarning = true`.

### 22. "ACT" come label azioni non convince
- Stato: 🔜 FUTURO
- Note: "ACT" sembra "atto". Trovare un'abbreviazione migliore o usare la parola intera. Candidati: "AZ" (it), icona senza testo, o parola intera se lo spazio lo permette.
