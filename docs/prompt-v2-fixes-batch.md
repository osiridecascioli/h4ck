# Prompt: v2 — Batch di fix

## ⚠️ Come lavorare

Un fix alla volta, committa spesso.

## 1. Splash dentro il laptop

La splash è su sfondo nero piatto. Deve apparire dentro lo "schermo" del portatile (con la cornice laptop visibile intorno). Stessa area dove poi compare il desktop.

## 2. Splash auto-close

La splash, una volta completata (barra al 100%, READY), passa automaticamente al desktop. Nessun click, nessun Enter, nessun input. Si chiude da sola dopo una breve pausa (~500ms dopo il READY).

## 3. Activity log — format testo

- **Togliere il datetime** ([12:00:01] etc.) — spreco di spazio
- **Testo troncato con "..."** se troppo lungo, ma il reward ($XX) deve essere sempre visibile, allineato a destra
- **Sequenze multi-simbolo**: mostrare il reward solo quando la sequenza è completata, non ad ogni simbolo. Deve essere chiaro che serve completare tutta la sequenza per il pagamento. Es: durante la sequenza nessuna riga nell'activity, alla fine della sequenza una riga con il reward.

## 4. Bug: activity non aggiunge righe dal giorno 3

Dal giorno 3 in poi l'activity_log non aggiunge nuove righe per gli hack completati (ma il totale del wallet si aggiorna). Le righe devono continuare ad apparire ogni giorno.

## 5. Wallet e calendar — no pallini chiusura

Togliere i pallini decorativi di finestra (quelli che simulano i bottoni macOS ● ● ●) dal wallet e dal calendar. Sono widget, non finestre — non sono chiudibili, non devono sembrare finestre.

## 6. Bug: activity si riapre dopo chiusura

Se il giocatore chiude l'activity con la X, al nuovo hack si riapre. Non deve: l'activity segue la volontà dell'utente. Se l'ha chiusa, resta chiusa. Si riapre solo se il giocatore clicca l'icona activity sul desktop.

## 7. Ordine icone desktop

Dal basso verso l'alto (o dalla posizione che ha più senso nel layout):
- ...hack, activity, shop (quando appare)...
- music
- settings
- trash (sempre ultima)

Trash è l'ultima icona, settings la penultima, music prima di settings.

## 8. Timer dentro hack_session

Il timer (barra + indicatore secondi) va **dentro** la finestra hack_session, non fuori sul desktop. Posizione dentro hack_session:
- top: 80px (dal bordo superiore della finestra)
- left: 135px
- right: 130px (cioè margine destro 130px)
- L'indicatore secondi rimanenti segue di conseguenza

Il timer nasce e muore con hack_session — quando la finestra si chiude, il timer sparisce.

## 9. Timestamp exploit — orario realistico

L'exploit_runner mostra timestamp che partono da [00:00:01]. Rendiamolo più realistico: l'hacker sta lavorando di notte/mattina presto. 

All'inizio di ogni sessione hack, generare un orario di partenza random tra le 00:00 e le 06:00 (hacker notturno). I minuti e secondi partono random, poi incrementano realisticamente riga per riga (+1-3 secondi per riga, non sempre uguale). Es:
```
[02:14:33] nmap -sV 192.168.1.44 → 3 ports open
[02:14:35] ssh root@192.168.1.44 → ACCESS DENIED
[02:14:38] brute-force md5:a1b2c3 → CRACKED
```

Ogni giorno/sessione ha un orario di partenza diverso.

## Regole generali di coding

- **Max ~150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-v2-fixes-batch.md`) dopo aver completato tutto e committato.
