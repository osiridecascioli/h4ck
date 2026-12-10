# Prompt: v2 — Collegare hack al ticker/newsfeed

## Problema

Nella v1 quando il giocatore completava un hack, una breaking news appariva nel ticker legata al target hackerato. Nella v2 questo collegamento manca — il ticker mostra solo news statiche.

## Fix

Quando il giocatore completa un hack (sequenza completa), iniettare una news dinamica nel ticker usando i template già esistenti in `ticker-news.js` (`makeDynamicNews()`). 

- La news deve apparire come prossima nel ticker (non in coda)
- Usare il tipo di job (mail/web/dns quando ci saranno) per scegliere il template
- Per ora sono tutti mail — usare i template mail

Verificare che `ticker-news.js` e `render-ticker.js` (dalla v1) siano già riusati nella v2. Se non lo sono, collegarli.

## Regole generali di coding

- **Max ~150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-v2-ticker-dynamic.md`) dopo aver completato tutto e committato.
