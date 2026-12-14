# Prompt: Window system 2/5 — Taskbar

> Elimina questo file dopo aver completato il lavoro. Richiede che il prompt 1/5 sia completato.

## Cosa fare

Barra in basso nel desktop che mostra i programmi minimizzati.

### Taskbar

- Barra fissa in basso (~30px altezza)
- Mostra un bottoncino per ogni finestra con stato `minimized`
- Ogni bottoncino: nome/icona della finestra, click → ripristina (`minimized` → `open`)
- Quando la finestra viene chiusa o riaperta, il bottoncino sparisce dalla taskbar

### Stile

Coerente con la palette: sfondo scuro, bordo top #333, bottoni con testo #aaa, hover ciano #00e5ff. Bottoni piccoli, inline.

## Cosa NON fare

- Non cambiare la logica minimize (fatta nel prompt 1)
- Non toccare miner/botnet come programmi (prompt successivo)

## File rilevanti

- `src/v2/ui/dom-render.js` o nuovo file `src/v2/ui/dom-taskbar.js`
- `src/v2/ui/v2.css`
- `src/v2/state.js` — legge stato finestre
