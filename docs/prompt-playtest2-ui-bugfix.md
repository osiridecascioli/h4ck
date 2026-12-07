# Prompt: Bugfix e UI post-playtest 2

## 1. RIG: due modalità (IDLE vs DAY-END)

La schermata RIG (Tab) ha due modalità:

**Durante IDLE** (gameplay attivo):
- Mostra solo upgrade posseduti
- Niente prezzi, niente tasti acquisto
- È il "tuo PC" — vedi cosa hai

**Durante DAY-END**:
- Mostra tutti gli upgrade (posseduti + disponibili)
- Prezzi visibili, stati comprabile/troppo caro/comprato
- Tasti per comprare attivi
- È il "negozio"

Implementazione: in `src/ui/rig.js`, controllare se `state.showDayEnd` è true per decidere quale modalità renderizzare. Due funzioni render o un flag che controlla cosa mostrare.

## 2. Rettangoli azioni: numero da 5+

In `src/ui/render-hud.js`, quando `state.actionsPerDay >= 5`, aggiungere il testo `"{actionsLeft}/{actionsPerDay}"` accanto ai quadratini. Sotto 5 mostrare solo i quadratini come ora.

## 3. Header job dinamico

In `src/ui/render-jobs.js`, cambiare l'header da `"JOBS [1-4]"` fisso a `"JOBS [1-{n}]"` dove n è il numero di job nel pool (escluso Day Job).

Aggiornare anche l'i18n: la chiave `jobs.header` diventa un template con placeholder, oppure comporlo nel codice: `t("jobs.header") + " [1-" + n + "]"`.

## 4. Navigazione RIG con frecce

Sostituire i tasti 1-9 nella RIG con navigazione a frecce:
- **Su/Giù**: sposta il cursore tra i nodi della categoria corrente
- **Sinistra/Destra**: cambia categoria
- **Invio**: compra l'upgrade selezionato
- Evidenziare visivamente il nodo selezionato (bordo ciano o simile)
- Lo stato `state.rigCursor` traccia { category, index }
- Mouse click continua a funzionare come prima

Aggiornare `src/input.js` e `src/ui/rig.js`.

## 5. BUG: Megacorp errore rimanda a MEMORIZE

Se sbagli durante il finale multi-round, ti rimanda alla fase MEMORIZE del round successivo. Dovrebbe invece terminare l'hack (torni in IDLE o DAY-END, detection +1). Inoltre nel report/stats l'hack fallito nella megacorp non viene contato come `failed`.

Verificare in `src/systems/hack.js` la logica del finale multi-round quando `result === 'wrong'`.

## 6. Schermata REPORT: pulsante restart mancante

La schermata di vittoria (REPORT/MEGACORP BREACHED) non ha il pulsante restart — c'è solo nella schermata game over. Aggiungere lo stesso pulsante restart anche nella schermata di vittoria. Rimuovere la scritta "ricarica per ricominciare" se ancora presente.

## 7. BUG: versione nel report clipboard

Il report clipboard mostra "HACK_RIG v0.1" fisso. Deve importare `VERSION` da `src/version.js` e usarlo.

## 8. BUG: tutorial opzioni cap (da playtest 1)

Giorno 1 dovrebbe avere max 2 opzioni, giorno 2 max 3, dal 3+ nessun cap. Aggiungere in `game-config.json`:
```json
"optionsPerDay": { "1": 2, "2": 3, "default": null }
```
In pattern generation: `Math.min(variant.options, tutorialCap)` quando il cap esiste (non null).

## Regole

- Modifiche incrementali, test dopo ogni punto
- Max 150 righe per file
- Lancia i test dopo ogni modifica: `node --test 'test/*.test.js'`
- `git add -A`, commit con messaggio descrittivo, e push

## Pulizia

Alla fine di tutto, cancella i prompt completati:
- `docs/prompt-migrate-config.md`
- `docs/prompt-i18n.md`
- `docs/prompt-progressive-hud.md`
- `docs/prompt-rename-rig.md`
- `docs/prompt-report-clipboard.md`
- `docs/prompt-auto-solve.md`
- `docs/prompt-playtest-rename.md`
- `docs/prompt-playtest-gameplay.md`
- `docs/prompt-playtest-report.md`
- `docs/prompt-playtest2-config.md`
- `docs/prompt-playtest2-ui-bugfix.md` (questo file)
