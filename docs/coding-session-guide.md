# Guida sessioni di coding

> Questo file NON si cancella. È il riferimento permanente per tutte le sessioni di coding.

## Prima di iniziare

1. Leggi `CLAUDE.md` — regole progetto, stack, struttura, comandi
2. Leggi `docs/design.md` — spec implementabile, fonte di verità
3. Se c'è un `docs/prompt-*.md`, quello è il tuo task. Leggilo.

## Regole di coding

- **Output piccoli**: una funzione alla volta, verifica che funzioni, poi la prossima
- **Max 150 righe per file**. Se un file supera, spezza in moduli con responsabilità chiara
- **const** di default, **let** solo se necessario, mai **var**
- **Nessuna dipendenza esterna**. Zero npm, zero framework
- **Nessuna classe** se non strettamente necessario. Preferisci oggetti plain e funzioni

## Test

- **Ogni modifica deve avere test** per il comportamento nuovo
- Lancia i test: `node --test 'test/*.test.js'`
- **Non cancellare MAI test esistenti**
- Se un test si rompe, fixalo — non cancellarlo

## A fine lavoro

1. Lancia i test, verifica che passano tutti
2. Aggiorna `docs/design.md` se hai cambiato comportamento di gioco
3. `git add` + `git commit` con messaggio descrittivo
4. `git push`
5. Deploy su itch.io: `bash tools/build-itch.sh --push` (richiede `source ~/.zshrc` per la API key, o farlo fare all'utente)
6. Se stavi eseguendo un `docs/prompt-*.md`, **cancellalo** e includi la cancellazione nel commit

## Cosa NON fare

- Non aggiungere dipendenze npm
- Non usare TypeScript
- Non ottimizzare prematuramente
- Non fare scelte di game design — se il prompt non lo specifica, chiedi
- Non committare file che contengono secret (.env, API key, ecc.)
