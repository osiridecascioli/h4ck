# Prompt: Migra costanti a game-config.json

## Obiettivo

Tutte le costanti di gameplay sono centralizzate in `src/config/game-config.json`. Ogni file che usa valori hardcoded deve leggere da lì. Il JSON è la single source of truth.

## Come caricare il config

Crea `src/config/config.js` che fa fetch del JSON e lo espone:

```js
let CONFIG = null;
export async function loadConfig() {
  const res = await fetch(new URL('./game-config.json', import.meta.url));
  CONFIG = await res.json();
  return CONFIG;
}
export function getConfig() { return CONFIG; }
```

`main.js` deve chiamare `await loadConfig()` prima di qualsiasi altra cosa. Tutti gli altri moduli usano `getConfig()`.

## File da modificare e cosa cambiare

### 1. `src/utils/constants.js`

Rimuovi: `DETECTION`, `DAY`, `REWARD`, `COMBO_MULTIPLIERS`, `PATTERN`.
Lascia: `COLORS`, `SYMBOLS`, `FONT`, `CANVAS`, `LAYOUT`, `TIMING` (sono costanti UI/rendering, non gameplay).

### 2. `src/systems/upgrade-defs.js`

`UPGRADE_DEFS`: i costi vengono dal config (`config.upgrades[id].cost`). Genera la lista dinamicamente da `getConfig().upgrades` oppure sovrascrivili al load. L'importante è che `UPGRADE_DEFS` continui ad avere la stessa struttura (array di oggetti con id, category, name, short, desc, cost).

### 3. `src/systems/upgrades.js`

Costanti hardcoded da sostituire:
- `getMemorizeBonusMs`: `1500`, `1500`, `2000` → `config.upgrades.cpu_v2.memorizeBonus`, `.cpu_v3.memorizeBonus`, `.cpu_v4.memorizeBonus`
- `getDetectionMax`: `7` → `config.detection.maxBase`; `2`, `3`, `5` → `config.upgrades.vpn_v1.detMaxBonus`, `.vpn_v2.detMaxBonus`, `.vpn_v3.detMaxBonus`
- `getDailyDetectionDelta`: `-1`, `0` → `config.upgrades.proxy_v2.detDailyMod`, `config.upgrades.proxy_v1.detDailyMod`
- `getAutoHackInfo`: `2`, `1`, `1.0`, `0.5` → dal config (script_v1.autoHack, script_v1.autoRewardPct, script_v2.autoRewardPct, script_v3.autoHack)
- `getExtraActions`: `1`, `1`, `2` → `config.upgrades.ram_v2.actions`, `.ram_v3.actions`, `.ram_v4.actions`
- `getTargetPoolSize`: `4` → `config.days.targetsPerDay.default`; `1`, `1`, `1` → `config.upgrades.scanner_v1.extraTargets`, ecc.
- `CAT_UNLOCK_ORDER`: `[2,'cpu'], [3,'ram']...` → genera da `config.categoryUnlockDay`
- `getUnlockedCategories`: demo day `2` → `config.demo.allCategoriesDay`

### 4. `src/systems/target-defs.js`

- `TIER_REWARDS`: `{1: {min:300, max:700}, ...}` → da `config.tiers`
- `FINALE_DAY`: `12` → `config.days.finaleDay`
- `TIER1_VARIANTS`: memorizeMs, symbolCount, optionCount → da `config.pattern.variants`
- Tier 2/3 variants: per ora non sono nel config (lascia hardcoded, nota nel backlog)

### 5. `src/systems/finale.js`

- `FINALE_ROUNDS`: array hardcoded → `config.finale.rounds`
- Reward `50000` in targets.js → `config.finale.reward`

### 6. `src/systems/combo.js`

- `COMBO_MULTIPLIERS` import → `config.combo.multipliers`
- Overclock v1 bonus `0.5` → `config.combo.overclockV1Bonus`
- Overclock v2 threshold `5` → `config.combo.overclockV2Threshold`
- Overclock v2 cap `4.0` → `config.combo.overclockV2Cap`

### 7. `src/systems/day.js`

- Detection: `state.day >= 3` → confronta con `config.detection.growthDays` (la detection sale solo nei giorni presenti nell'array)
- Demo detection: `state.day >= 1` → `config.demo.detGraceEnd`

### 8. `src/systems/hack.js`

- Demo reward multiplier `3` → `config.demo.rewardMultiplier`

### 9. `src/game.js`

- `BASE_MEMORIZE_MS = 3000` → `config.pattern.baseMemorizeMs`
- `DAY.actionsPerDay` in createState → `config.days.actionsPerDay.default` (ma nota: giorno 1 ha 1 azione, giorno 2 ne ha 2, dal giorno 3 in poi 3. Implementa la lookup da `config.days.actionsPerDay`)

### 10. `src/systems/targets.js`

- `getUnlockedTiers`: `day >= 5`, `day >= 8` → da `config.tierUnlockDay`
- Demo: `day >= 2`, `day >= 4` → da `config.demo.tierUnlockDay`
- `FINALE_DAY`: già importato da target-defs, che legge dal config
- Finale reward `50000` → `config.finale.reward`

### 11. `src/ui/admin-panel.js`

- Reset: `actionsLeft: 3`, `actionsPerDay: 3` → `config.days.actionsPerDay.default`
- All Upgr: `actionsPerDay = 3 + 4` → calcola da config (base + somma RAM actions)
- `generateTargets(1, 4)` → `generateTargets(1, config.days.targetsPerDay.default)`

## Regole

- Modifiche piccole e incrementali: un file alla volta, test dopo ogni file.
- Max 150 righe per file. Se un file cresce, spezzalo.
- Scrivi test per `config.js` (che il load funzioni e le chiavi esistano).
- I test esistenti devono continuare a passare. Se un test importa costanti rimosse, aggiornalo.
- Non toccare `COLORS`, `SYMBOLS`, `FONT`, `CANVAS`, `LAYOUT`, `TIMING`: sono costanti UI, non gameplay.
- Lancia i test dopo ogni modifica: `node --test 'test/*.test.js'`

## Ordine consigliato

1. Crea `src/config/config.js` + test
2. Aggiorna `main.js` per caricare il config prima di tutto
3. Migra `constants.js` (rimuovi le costanti gameplay)
4. Migra `upgrade-defs.js` e `upgrades.js`
5. Migra `target-defs.js` e `targets.js`
6. Migra `combo.js`
7. Migra `finale.js`
8. Migra `day.js` e `hack.js`
9. Migra `game.js`
10. Migra `admin-panel.js`

Alla fine, `git add -A`, commit con messaggio descrittivo, e push.
