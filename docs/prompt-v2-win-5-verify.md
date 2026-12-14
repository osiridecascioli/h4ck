# Prompt: Window system 5/5 — Verifica e fix

> Elimina questo file dopo aver completato il lavoro. Richiede che i prompt 1-4/5 siano completati.

## Cosa fare

Verifica end-to-end che tutto funzioni:

1. **Minimize**: tutte le finestre minimizzabili (activity_log, hack_session, shop, miner, botnet) si minimizzano con il bottone `—`. Exploit_runner ha solo la X.
2. **Taskbar**: i programmi minimizzati appaiono nella taskbar. Click → ripristina. Chiusura → sparisce dalla taskbar.
3. **Miner**: icona desktop appare dopo acquisto. Click → apri + mining attivo. X → mining si ferma. Minimize → mining continua. Riapertura → mining riprende.
4. **Botnet**: stessa cosa. Splash solo la prima volta.
5. **Hack session minimizzata**: il timer del giorno continua quando minimizzi la hack session.
6. **Nessuna regressione**: gli hack manuali funzionano, il rhythm-hack funziona, lo shop funziona, il report finale funziona.

Lancia i test: `node --test 'test/*.test.js'`

Fix qualsiasi problema trovato.

## Cosa NON fare

- Non aggiungere feature nuove
