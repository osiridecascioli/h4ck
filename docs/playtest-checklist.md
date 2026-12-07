# HACK_RIG — Playtest Checklist

> Da seguire prima di far provare il gioco agli amici. Verifica che tutto funzioni end-to-end.

---

## 1. Tutorial (giorni 1-2)

- [v] Giorno 1: 1 sola azione, 2 job nel pool + Day Job
- [x] Giorno 1: pattern con 4 simboli, 2 opzioni -> vedo 3 opzioni '/Users/osiride.cascioli/Desktop/Screenshot 2026-12-07 alle 01.32.42.png' è perché ho scelto DNS? 
- [v] Giorno 1: HUD mostra solo soldi, giorno, azioni. NO detection visibile.
- [v] Giorno 2: 2 azioni, 3 job nel pool
- [v] Giorno 2: 3 opzioni
- [v] Giorno 2: categoria Decoder sbloccata nel RIG
- [v] Detection NON sale nei giorni 1-2 (periodo di grazia)
- [v] Hack sbagliato nei giorni 1-2: detection +1 e detection appare nell'HUD
- [v] Fine giorno 1: combo si resetta

## 2. Onboarding (giorno 3)

- [v] 3 azioni, 4 job, pattern completo (4 simboli, 3 opzioni)
- [v] Categoria Scanner sbloccata
- [x] Detection appare nell'HUD (giorno 3, anche senza errori) -> non compare
- [x] Detection +1 (primo giorno dispari ≥3)
- [x] Primo upgrade comprabile con i soldi accumulati -> a fine giorno 2 avevo 1550, decoder v2 comprabile

## 3. Crescita (giorni 4-7)

- [ ] Nuova categoria ogni giorno: RAM(4)→VPN(5)→Scripts(6)→Exploit(7)
- [ ] Tier 2 appare dal giorno 5 (2 azioni, reward $2000-4000)
- [ ] Combo funziona: hack consecutivi nello stesso giorno scalano x1→x1.5→x2→x2.5→x3
- [v] Skip: consuma azione, $0, combo reset, detection invariata
- [ ] Hack sbagliato: consuma azione, $0, combo reset, detection +1
- [ ] Detection sale nei giorni dispari (3, 5, 7)
- [ ] VPN disponibile dal giorno 5 (prima che detection diventi critica)
- [ ] Upgrade Decoder: tempo memorizzazione aumenta visibilmente
- [ ] Upgrade RAM: azioni per giorno aumentano
- [ ] Scanner: job nel pool aumentano
- [v] Day Job: sempre disponibile, $75, niente pattern

## 4. Potenza (giorni 8-11)

- [ ] Tier 3 appare dal giorno 8 (3 azioni, reward $7000-12000)
- [ ] Categoria Overclock sbloccata (giorno 8), Proxy (giorno 9)
- [ ] Scripts: job auto-hackati appaiono verdi con icona nel pool
- [ ] Scripts: reward auto-hack corretto (50% con v1, 100% con v2)
- [ ] Overclock v1: combo multiplier +0.5 per livello
- [ ] Proxy v1: detection NON sale nei giorni dispari
- [ ] VPN: detection max aumenta (verificare HUD)
- [ ] Non riesci a comprare tutto — il budget forza scelte

## 5. Finale (giorni 12+)

- [ ] MEGACORP_MAINFRAME appare in cima alla lista dal giorno 12
- [ ] Bordo oro/giallo, tag "FINALE" visibile
- [ ] Costa TUTTE le azioni del giorno
- [ ] Multi-round: 3-5 pattern di fila, difficoltà crescente
- [ ] Errore durante finale: detection +1 ma si continua
- [ ] Detection al max durante finale: fallito, torni alla lista
- [ ] Puoi ritentare il giorno dopo
- [ ] Completare il finale: mostra report card

## 6. Report Card

- [ ] Mostra: giorni, soldi guadagnati, soldi spesi, hack riusciti/falliti/skippati, detection finale
- [ ] Build con giorno di acquisto e costo
- [ ] Log hack con job scelti e esiti
- [ ] Bottone "Copia report" funziona
- [ ] Estetica: sfondo scuro, testo verde, stile terminale

## 7. Game Over

- [ ] Detection raggiunge il max → game over
- [ ] Messaggio chiaro ("Detection al massimo")
- [ ] Possibile ricominciare

## 8. UI generale

- [ ] HUD sempre visibile: soldi, giorno, azioni
- [ ] Detection visibile solo quando > 0 o giorno ≥ 3
- [ ] Detection leggibile e grande
- [ ] RIG: Tab apre/chiude
- [ ] RIG: nodi mostrano nome, effetto, costo, stato (comprabile/troppo caro/comprato)
- [ ] Tasti numerici funzionano (1-4 per job, 1-9 per upgrade)
- [ ] Spazio per skip timer memorizzazione
- [ ] E per fine giorno
- [ ] IDLE con 0 azioni: il giocatore preme E per finire (no DAY-END automatico)
- [ ] Nessun testo troncato o fuori schermo
- [ ] 5 simboli: padding sufficiente nel contenitore

## 9. Demo Mode

- [ ] Attivabile dall'admin panel
- [ ] Reward x3
- [ ] Tier sbloccati prima (tier 2 giorno 2, tier 3 giorno 4)
- [ ] Finale dal giorno 5
- [ ] Tutte le categorie sbloccate dal giorno 2
- [ ] Partita completabile in ~5 minuti

## 10. Bilanciamento (sensazioni)

- [ ] Compro qualcosa ogni 1-2 giorni? Mai "devo grindare 5 giorni"
- [ ] Detection crea tensione ma non frustrazione?
- [ ] Skip è una scelta tattica, non la cosa da fare sempre?
- [ ] Il finale è difficile ma fattibile con una build ragionevole?
- [ ] La partita dura 10-20 minuti?
- [ ] C'è un momento "wow, ora sono potente" (giorni 8-10)?
- [ ] Non riesco a comprare tutto — devo scegliere una build

---

## Note dal playtest

_Spazio libero per appunti durante il test._
