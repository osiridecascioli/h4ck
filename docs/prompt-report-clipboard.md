# Prompt: Report copiabile a fine partita

## Obiettivo

Alla report card (fine partita o game over), il gioco mostra un bottone "📋 Copia report". Click → copia negli appunti un blocco di testo con le stats della partita. Il tester lo incolla nel Google Form di feedback.

## Formato report

```
HACK_RIG v0.1
Giorni: {day} | Soldi: ${earned} | Spesi: ${spent}
Hack: {hacked}✓ {failed}✗ {skipped}↷ | Detection: {det}/{detMax}
Build: {lista upgrade comprati, separati da virgola}
Esito: {COMPLETATO | GAME OVER | INCOMPLETO}
```

Esempio:
```
HACK_RIG v0.1
Giorni: 13 | Soldi: $47,350 | Spesi: $38,000
Hack: 34✓ 4✗ 7↷ | Detection: 8/10
Build: CPU v3, RAM v4, Script v2, VPN v2, Scanner v1
Esito: COMPLETATO
```

## Implementazione

Il bottone è un elemento DOM (`<button>`) sovrapposto al canvas, non disegnato su canvas. Così è cliccabile senza hit-testing custom.

```js
const btn = document.createElement('button');
btn.textContent = '📋 Copia report';
btn.style.cssText = 'position:absolute; bottom:20px; right:20px; font-family:monospace; font-size:14px; padding:8px 16px; background:#111; color:#00ff41; border:1px solid #00ff41; cursor:pointer;';
document.body.appendChild(btn);

btn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(buildReport(state));
  btn.textContent = '✓ Copiato!';
  setTimeout(() => btn.textContent = '📋 Copia report', 2000);
});
```

La funzione `buildReport(state)` assembla la stringa dal game state:
- `state.day`, `state.stats.earned`, `state.stats.spent`
- `state.stats.hacked`, `state.stats.failed`, `state.stats.skipped`
- `state.detection`, detection max (da `getDetectionMax`)
- `state.upgrades` (Set di id) → mappa a nomi leggibili via UPGRADE_DEFS
- Esito: `state.finaleComplete` → "COMPLETATO", `state.gameOver` → "GAME OVER", altrimenti "INCOMPLETO"

## Dove mostrarlo

- Nella schermata report card (finale completato)
- Nella schermata game over
- Il bottone appare solo in queste schermate, si rimuove se il giocatore ricomincia

## Dove mettere il codice

Nuovo file `src/ui/report.js` con `buildReport(state)` e `showReportButton(state)` / `hideReportButton()`.

## Regole

- Max 150 righe per file
- Test per `buildReport()` (verifica formato output con stato finto)
- Il bottone DOM non deve interferire col canvas durante il gameplay (mostralo solo a fine partita)
- `git add -A`, commit con messaggio descrittivo, e push
