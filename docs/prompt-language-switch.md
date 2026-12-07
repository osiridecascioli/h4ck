# Prompt: Default inglese + pulsante cambio lingua

## Obiettivo

Il gioco parte in inglese (per itch.io, pubblico internazionale). Un pulsante in-game permette di cambiare lingua a italiano senza ricaricare la pagina.

## Stato attuale

- `src/config/i18n/i18n.js`: carica JSON di traduzione, espone `t(key, params)`
- `src/config/i18n/en.json` e `it.json`: già esistono entrambi
- `src/main.js` riga 14: `const lang = new URLSearchParams(location.search).get('lang') || 'it'`
- La lingua attuale è decisa dal query param `?lang=en`, default `'it'`

## Cosa fare

### 1. Cambiare il default da `'it'` a `'en'`

In `src/main.js`, cambiare il fallback:
```js
// Prima
const lang = new URLSearchParams(location.search).get('lang') || 'it';
// Dopo
const lang = new URLSearchParams(location.search).get('lang') || 'en';
```

### 2. Aggiungere pulsante cambio lingua nell'HUD

Pulsante piccolo e discreto nell'angolo in alto a destra del canvas (sopra o sotto il pannello azioni). Mostra la bandiera/sigla della ALTRA lingua disponibile:
- Se stai giocando in EN → mostra "🇮🇹 IT"
- Se stai giocando in IT → mostra "🇬🇧 EN"

Click → ricarica le stringhe con `loadI18n(newLang)` e aggiorna lo state. **Non ricaricare la pagina** — il gioco deve continuare senza perdere lo stato.

### 3. Rendere `loadI18n` richiamabile a runtime

Ora `loadI18n` è chiamata una volta in `main.js` prima di tutto. Deve poter essere richiamata di nuovo a partita in corso:
- Aggiungere una funzione `switchLanguage(lang)` che ricarica le stringhe
- Lo state di gioco non deve essere toccato — cambiano solo le stringhe UI
- Il prossimo frame di render userà automaticamente le nuove stringhe (perché `t()` legge da `STRINGS` che viene sostituito)

### 4. Persistere la scelta

Salvare la lingua scelta in `localStorage`:
```js
localStorage.setItem('hack-rig-lang', lang);
```

Al caricamento, leggere da localStorage prima del query param:
```js
const lang = localStorage.getItem('hack-rig-lang')
  || new URLSearchParams(location.search).get('lang')
  || 'en';
```

### 5. Verificare completezza traduzioni

Controllare che `en.json` abbia tutte le chiavi di `it.json` e viceversa. Se mancano chiavi in inglese, tradurle. Il glossario intoccabile (da prompt-i18n.md, se ancora esiste): hack, target, tier, reward, combo, skip, breach, detection, auto-hack, rig, exploit, proxy, overclock, scanner, CPU, RAM, VPN, Scripts, DET — questi termini restano uguali in entrambe le lingue.

## Cosa NON fare

- Non aggiungere altre lingue oltre EN e IT
- Non ricaricare la pagina al cambio lingua
- Non perdere lo stato di gioco
- Non mettere il pulsante nel menu o in un overlay — deve essere sempre visibile e discreto

## Regole generali di coding

- **Output piccoli**: una funzione alla volta.
- **Max 150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro. Non cancellare test.
- **Aggiornare `docs/design.md`** se serve (sezione lingue/i18n).
- **Commit e push** a fine lavoro.
