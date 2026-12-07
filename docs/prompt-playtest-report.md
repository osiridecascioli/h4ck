# Prompt: Report clipboard migliorato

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
