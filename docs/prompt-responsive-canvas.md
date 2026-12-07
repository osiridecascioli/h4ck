# Prompt: Canvas responsive 16:9

## Obiettivo

Il canvas del gioco deve diventare responsive: scala per riempire lo spazio disponibile nel browser mantenendo il ratio 16:9. La risoluzione logica di riferimento diventa 1280×720.

## Comportamento atteso

- **Risoluzione logica**: 1280×720 (16:9). Tutto il rendering usa queste coordinate interne.
- **Scaling**: il canvas si ridimensiona per riempire la finestra del browser mantenendo il ratio 16:9. Letterbox (bande nere) se il ratio della finestra non è 16:9.
- **Minimo**: sotto 900px di larghezza della finestra, il canvas smette di rimpicciolirsi. Comparirà scroll orizzontale — va bene, non è il nostro target (servirebbe un layout mobile diverso).
- **Nessun massimo**: se la finestra è enorme, il canvas scala. I pixel si ingrandiscono, l'estetica lo permette.
- **Coordinate mouse**: devono funzionare correttamente a qualsiasi scala. I click devono convertire da coordinate schermo a coordinate logiche 1280×720.

## Layout interno

Il layout attuale (pannello sinistro 300px, divider, pannello destro 570px) va ricalcolato per 1280×720. Stesse proporzioni, più spazio. La sessione coding decide i numeri esatti — l'importante è che il gioco usi tutto lo spazio orizzontale disponibile e che le scritte siano più leggibili di prima.

## Cosa aggiornare

- Le costanti CANVAS e LAYOUT in constants.js
- Il setup canvas e il resize listener in main.js
- Il CSS in index.html per il letterbox
- `docs/itch-page.md`: viewport dimensions da 900×600 a 1280×720

## Cosa NON cambiare

- Il gameplay, le meccaniche, i colori, i font
- La logica di rendering (i moduli ui/ usano coordinate logiche, che ora sono semplicemente più grandi)

## Regole generali di coding

- **Max 150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-responsive-canvas.md`) dopo aver completato tutto e committato.
