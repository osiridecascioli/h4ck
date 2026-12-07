# Prompt: Bugfix tutorial + Report clipboard migliorato

## 0. BUG: tutorial progressivo non funziona

Il config ha valori per giorno per azioni e job:
```json
"actionsPerDay": { "1": 1, "2": 2, "default": 3 },
"targetsPerDay": { "1": 2, "2": 3, "default": 4 }
```

Ma il codice usa sempre `default`. Fix: ovunque si legge `actionsPerDay` o `targetsPerDay`, fare lookup per giorno:

```js
const actionsPerDay = config.days.actionsPerDay;
const actions = actionsPerDay[String(state.day)] ?? actionsPerDay.default;
```

File da controllare:
- `src/game.js` — `createState()` (righe 20-21) e `resetDay` o simili (righe 73-74)
- `src/systems/day.js` — `nextDay`, dove si resettano le azioni e si generano i job
- Ovunque si chiama `generateJobs` — il poolSize deve venire da `targetsPerDay[day]`

Verificare che giorno 1 abbia 1 azione e 2 job, giorno 2 abbia 2 azioni e 3 job, giorno 3+ abbia 3 azioni e 4 job.

## Obiettivo

Arricchire il report di fine partita con dati utili per il bilanciamento: giorno di acquisto per ogni upgrade e lista hack con esiti.

## 1. Tracking acquisti upgrade

### In game state
Aggiungere a `createState()`:
```js
upgradeLog: []  // { id, day, cost }
```

Quando si compra un upgrade (in `upgrades.js` o dove avviene `buyUpgrade`), pushare:
```js
state.upgradeLog.push({ id: upgradeId, day: state.day, cost: upgradeCost });
```

## 2. Tracking hack eseguiti

### In game state
Aggiungere a `createState()`:
```js
hackLog: []  // { day, job, tier, variant, result }
```

Dopo ogni hack (in `hack.js`), pushare:
```js
state.hackLog.push({
  day: state.day,
  job: jobName,       // es. "mail_server_04"
  tier: tierNumber,   // 1, 2, 3
  variant: variantId, // "mail", "web", "dns"
  result: 'success'   // 'success' | 'fail' | 'skip'
});
```

## 3. Report clipboard aggiornato

Formato:

```
HACK_RIG v{version}
Giorni: {day} | Soldi: ${earned} | Spesi: ${spent}
Hack: {hacked}✓ {failed}✗ {skipped}↷ | Detection: {det}/{detMax}
Esito: {MEGACORP BREACHED | GAME OVER | INCOMPLETO}

Build:
  Day 2: Decoder v2 ($900)
  Day 3: RAM 16GB ($1200)
  Day 4: Scanner v1 ($1500), Script v1 ($1500)
  ...

Hack log:
  Day 1: mail_server_04 T1 ✓
  Day 2: web_server_12 T1 ✓, dns_server_03 T1 ✗
  Day 3: web_server_07 T1 ✓, mail_server_11 T1 ✓, Day Job ✓
  ...
```

### Generazione
In `src/ui/report.js`, aggiornare `buildReport(state)`:
- Raggruppare `upgradeLog` per giorno
- Raggruppare `hackLog` per giorno
- Usare i nomi degli upgrade da UPGRADE_DEFS (non gli id raw)

## Regole

- Max 150 righe per file, spezza se necessario
- Test per `buildReport()` con i nuovi campi
- Lancia i test dopo ogni modifica: `node --test 'test/*.test.js'`
- `git add -A`, commit con messaggio descrittivo, e push
