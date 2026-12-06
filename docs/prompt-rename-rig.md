# Prompt: Rinomina skill-tree → rig ovunque

## Obiettivo

Eliminare il termine "skill tree" dal codebase. La schermata si chiama **RIG**. Rename completo: file, funzioni, variabili, chiavi i18n, test.

## Rinominazioni

### File
- `src/ui/skill-tree.js` → `src/ui/rig.js`
- `src/ui/skill-tree-node.js` → `src/ui/rig-node.js`

### Variabili e funzioni (tutti i file che le usano)
- `showSkillTree` → `showRig`
- `skillTreeBoxes` → `rigBoxes`
- `skillTreeBuyable` → `rigBuyable`
- `toggleSkillTree` → `toggleRig`
- `renderSkillTree` → `renderRig`
- `dayEndSkillTree` → `dayEndRig`

### Chiavi i18n (`it.json` e `en.json`)
- `"skillTree"` → `"rig"` (la sezione intera)
- I riferimenti `t('skillTree.header')` → `t('rig.header')` ecc.

### Import
- Tutti gli import da `'./skill-tree.js'` → `'./rig.js'`
- Tutti gli import da `'./skill-tree-node.js'` → `'./rig-node.js'`

## File coinvolti

Codice:
- `src/ui/skill-tree.js` → `src/ui/rig.js`
- `src/ui/skill-tree-node.js` → `src/ui/rig-node.js`
- `src/ui/render.js`
- `src/ui/render-day-end.js`
- `src/ui/admin-panel.js`
- `src/game.js`
- `src/systems/day.js`
- `src/systems/hack.js`
- `src/input.js`
- `src/main.js`

I18n:
- `src/config/i18n/it.json`
- `src/config/i18n/en.json`

Test:
- `test/game-extra.test.js`
- `test/detection.test.js`
- `test/input.test.js`
- `test/i18n.test.js`

## Regole

- Rename meccanico, nessun cambio di logica
- Cerca-e-sostituisci, nessuna riga deve più contenere "skillTree" o "skill-tree" o "skill tree" (tranne eventuali commenti storici, che vanno aggiornati pure quelli)
- Max 150 righe per file
- Lancia i test dopo la modifica: `node --test 'test/*.test.js'`
- `git add -A`, commit con messaggio descrittivo, e push
