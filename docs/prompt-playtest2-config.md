# Prompt: Modifiche config e bilanciamento post-playtest 2

## 1. Day Job: appare solo dal giorno 3+

In `src/systems/day.js` (o dove si genera il pool di job): il Day Job va aggiunto al pool solo se `state.day >= 3`. Giorni 1-2 non lo mostrano.

## 2. Detection: progressione accelerata

In `game-config.json`, cambiare la struttura detection da array a oggetto con importi:

```json
"detection": {
  "maxBase": 7,
  "growth": { "3": 1, "5": 1, "7": 1, "9": 2, "11": 2, "13": 3, "15": 4 },
  "gracePeriod": 2
}
```

Il campo `growthDays` (array) non esiste più. Sostituire con `growth` (oggetto giorno → importo).

In `src/systems/day.js` (o dove si applica la crescita detection a fine giorno): leggere `config.detection.growth[state.day]` invece di controllare se il giorno è nell'array. Se il giorno non è una chiave, +0.

Il messaggio di DAY-END deve mostrare l'importo corretto: "+2 DETECTION" quando sale di 2, non sempre "+1".

Aggiornare anche il simulatore `tools/simulate.py` per leggere il nuovo formato.

## 3. Overclock v2: cambiare effetto

OC v2 diventa +0.5 combo (identico a OC v1). Non più "x4.0 a 5+ hack".

In `game-config.json`:
```json
"overclock_v2": { "cat": "overclock", "cost": 7200, "comboBonus": 0.5 }
```

Rimuovere `comboCap` da overclock_v2. Rimuovere `overclockV2Threshold` e `overclockV2Cap` dalla sezione `combo` (non servono più).

In `src/systems/combo.js`: rimuovere la logica speciale per OC v2 (threshold/cap). OC v2 usa lo stesso codice di OC v1 — aggiunge comboBonus.

In i18n (`it.json` e `en.json`): aggiornare descrizione OC v2:
- it: "Combo multiplier +0.5 per livello (cumulativo con OC v1)"
- en: "Combo multiplier +0.5 per tier (stacks with OC v1)"

In `upgrade-defs.js`: aggiornare short e desc.

## 4. Ordine categorie sblocco

In `game-config.json`, sezione `categoryUnlockDay`:
```json
{
  "decoder": 2,
  "scanner": 3,
  "ram": 4,
  "vpn": 5,
  "scripts": 6,
  "exploit": 7,
  "overclock": 8,
  "proxy": 9
}
```

## 5. Job ordinati per reward decrescente

In `src/systems/jobs.js` (o dove si genera il pool): dopo aver generato i job, ordinarli per reward decrescente. Il Day Job resta sempre in fondo (separato, dopo l'ordinamento).

## Regole

- Lancia i test dopo ogni modifica: `node --test 'test/*.test.js'`
- Max 150 righe per file
- `git add -A`, commit con messaggio descrittivo, e push
