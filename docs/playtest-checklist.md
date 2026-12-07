# HACK_RIG — Playtest Checklist

> Da seguire prima di far provare il gioco agli amici. Verifica che tutto funzioni end-to-end.

---

## 1. Tutorial (giorni 1-2)

- [v] Giorno 1: 1 sola azione, 2 job nel pool + Day Job
- [v] Giorno 1: pattern con 4 simboli, 2 opzioni -> vedo 3 opzioni '/Users/osiride.cascioli/Desktop/Screenshot 2026-12-07 alle 01.32.42.png' è perché ho scelto DNS? 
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
- [v] Detection appare nell'HUD (giorno 3, anche senza errori)
- [v] Detection +1 (primo giorno dispari ≥3)
- [v] Primo upgrade comprabile con i soldi accumulati

## 3. Crescita (giorni 4-7)

- [v] Nuova categoria ogni giorno: RAM(4)→VPN(5)→Scripts(6)→Exploit(7)
- [v] Tier 2 appare dal giorno 5 (2 azioni, reward $2000-4000)
- [v] Combo funziona: hack consecutivi nello stesso giorno scalano x1→x1.5→x2→x2.5→x3
- [v] Skip: consuma azione, $0, combo reset, detection invariata
- [v] Hack sbagliato: consuma azione, $0, combo reset, detection +1
- [v] Detection sale nei giorni dispari (3, 5, 7)
- [v] VPN disponibile dal giorno 5 (prima che detection diventi critica)
- [v] Upgrade Decoder: tempo memorizzazione aumenta visibilmente
- [v] Upgrade RAM: azioni per giorno aumentano
- [v] Scanner: job nel pool aumentano
- [v] Day Job: sempre disponibile, $75, niente pattern

## 4. Potenza (giorni 8-11)

- [v] Tier 3 appare dal giorno 8 (3 azioni, reward $7000-12000)
- [v] Categoria Overclock sbloccata (giorno 8), Proxy (giorno 9)
- [v] Scripts: job auto-hackati appaiono verdi con icona nel pool
- [v] Scripts: reward auto-hack corretto (50% con v1, 100% con v2)
- [v] Overclock v1: combo multiplier +0.5 per livello, 
- [v] Proxy v1: detection NON sale nei giorni dispari
- [v] VPN: detection max aumenta (verificare HUD)
- [v] Non riesci a comprare tutto — il budget forza scelte

## 5. Finale (giorni 12+)

- [v] MEGACORP_MAINFRAME appare in cima alla lista dal giorno 12
- [v] Bordo oro/giallo, tag "FINALE" visibile
- [v] Costa TUTTE le azioni del giorno
- [v] Multi-round: 3-5 pattern di fila, difficoltà crescente (scegliamo il numero, 4 mi sembra un buon compromesso)
- [-] Errore durante finale: detection +1 ma si continua --> si continua, cosa? mi aspettvo il gioco, non l'hack, mi aspettavo il fine giornata
- [x] Detection al max durante finale: fallito, torni alla lista
- [x] Puoi ritentare il giorno dopo
- [v] Completare il finale: mostra report card

## 6. Report Card

- [v] Mostra: giorni, soldi guadagnati, soldi spesi, hack riusciti/falliti/skippati, detection finale
- [v] Build con giorno di acquisto e costo
- [v] Log hack con job scelti e esiti
- [v] Bottone "Copia report" funziona
- [v] Estetica: sfondo scuro, testo verde, stile terminale

## 7. Game Over

- [v] Detection raggiunge il max → game over
- [v] Messaggio chiaro ("Detection al massimo")
- [v] Possibile ricominciare

## 8. UI generale

- [v] HUD sempre visibile: soldi, giorno, azioni
- [v] Detection visibile solo quando > 0 o giorno ≥ 3
- [v] Detection leggibile e grande
- [v] RIG: Tab apre/chiude
- [v] RIG: nodi mostrano nome, effetto, costo, stato (comprabile/troppo caro/comprato)
- [-] Tasti numerici funzionano (1-4 per job, 1-9 per upgrade)
- [v] Spazio per skip timer memorizzazione
- [v] E per fine giorno
- [v] IDLE con 0 azioni: il giocatore preme E per finire (no DAY-END automatico)
- [v] Nessun testo troncato o fuori schermo
- [v] 5 simboli: padding sufficiente nel contenitore

## 9. Demo Mode

- [v] Attivabile dall'admin panel
- [v] Reward x3
- [v] Tier sbloccati prima (tier 2 giorno 2, tier 3 giorno 4)
- [v] Finale dal giorno 5
- [v] Tutte le categorie sbloccate dal giorno 2
- [v] Partita completabile in ~5 minuti

## 10. Bilanciamento (sensazioni)

- [v] Compro qualcosa ogni 1-2 giorni? Mai "devo grindare 5 giorni"
- [v] Detection crea tensione ma non frustrazione?
- [v] Skip è una scelta tattica, non la cosa da fare sempre?
- [v] Il finale è difficile ma fattibile con una build ragionevole?
- [v] La partita dura ~5 minuti? --> sì, durata attuale confermata. Run più lunga (15-20 min) è obiettivo futuro.
- [v] C'è un momento "wow, ora sono potente" (giorni 8-10)?
- [x] Non riesco a comprare tutto — devo scegliere una build --> no, servono forse più upgrade, inteso come più categorie, ma possiamo vederlo dopo.

---

## Note dal playtest

_Spazio libero per appunti durante il test._

HACK_RIG v0.1
Giorni: 12 | Soldi: $208950 | Spesi: $53700
Hack: 41✓ 0✗ 0↷ | Detection: 5/7
Esito: MEGACORP BREACHED

Build:
  Day 3: Scanner v1 ($1500)
  Day 4: Decoder v2 ($900)
  Day 5: RAM 16GB ($1200), RAM 32GB ($3000), Scanner v2 ($4200)
  Day 6: RAM 64GB ($7200), Script v1 ($1500)
  Day 8: OC v2 ($7200), OC v1 ($2400), Script v2 ($3600), Scanner v3 ($9600)
  Day 9: Proxy v1 ($3000), Script v3 ($8400)

Hack log:
  Day 1: web_server_20 T1 ✓
  Day 2: mail_server_82 T1 ✓, mail_server_23 T1 ✓
  Day 3: web_server_39 T1 ✓, web_server_49 T1 ✓, dns_server_84 T1 ✓
  Day 4: mail_server_62 T1 ✓, web_server_08 T1 ✓, mail_server_61 T1 ✓
  Day 5: mail_server_69 T2 ✓, web_server_43 T1 ✓, mail_server_00 T1 ✓, dns_server_36 T1 ✓
  Day 6: web_server_29 T2 ✓, web_server_08 T1 ✓, mail_server_09 T1 ✓, web_server_70 T1 ✓
  Day 7: dns_server_87 T2 ✓, web_server_13 T1 ✓, mail_server_71 T1 ✓, dns_server_97 T1 ✓, web_server_43 T1 ✓, Day Job ✓
  Day 8: dns_server_73 T1 ✓, mail_server_36 T1 ✓, dns_server_00 T3 ✓, mail_server_79 T2 ✓
  Day 9: web_server_48 T1 ✓, web_server_88 T1 ✓, dns_server_28 T1 ✓, web_server_70 T1 ✓, web_server_76 T3 ✓
  Day 10: dns_server_97 T1 ✓, mail_server_06 T1 ✓, mail_server_07 T2 ✓, dns_server_86 T3 ✓
  Day 11: web_server_99 T1 ✓, web_server_97 T1 ✓, dns_server_91 T3 ✓, mail_server_34 T2 ✓