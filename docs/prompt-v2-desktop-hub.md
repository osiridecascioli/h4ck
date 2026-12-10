# Prompt: v2 — Desktop come hub, rework flusso di gioco

## Contesto

Cambio di paradigma: il desktop del laptop è l'hub del gioco. Non esiste più una schermata "day-end" separata. Il giocatore è sempre sul desktop e apre/chiude app. Questo prompt riscrive il flusso di gioco.

## ⚠️ Come lavorare

Lavora a step, committa spesso. Non riscrivere tutto in una risposta.

## Flusso di gioco nuovo

### Splash → Desktop (giorno 1 start)

Dopo la splash, il giocatore vede il desktop del laptop. Sul desktop ci sono:

**Icone cliccabili:**
- **hack** (icona principale) — apre il minigame
- **cestino** — placeholder, non fa niente (ma il desktop sembra meno vuoto)
- **note** — placeholder, non fa niente
- **music** — placeholder, non fa niente  
- **opzioni/settings** — placeholder, non fa niente

**Widget:**
- **cal** — mostra DAY 1

Niente finestre aperte. Desktop pulito (ma con icone).

### Click su hack → Gioco (giorno 1)

Cliccando l'icona hack:
- Si aprono 3 finestre: **hack_session** (primo piano), **exploit_runner** (dietro a sinistra), **activity_log** (dietro a destra)
- Il calendario passa a DAY 1 (o resta DAY 1 se è il primo giorno)
- Timer 10 secondi parte
- Il giocatore gioca (simboli, come ora)

### Timer scade → Desktop (giorno 1 end)

Quando il timer finisce:
- **hack_session** si chiude
- **exploit_runner** si chiude
- **activity_log** resta aperta — mostra il log degli hack fatti
- Compare il **widget wallet** (non c'era prima). Fa un breve lampeggio/animazione, poi mostra il totale guadagnato (da $0 al totale, tipo contatore che sale)
- Nell'activity_log compare una riga di riepilogo in fondo:
  ```
  ─────────────────────
  TOTAL: $520
  ```
  (con linea sopra, come le addizioni)
- Compare l'**icona activity_log** tra le icone del desktop (per riaprirla se il giocatore la chiude)

Il giocatore è sul desktop. Nessun bottone "next day". Guarda i risultati, esplora.

### Click su hack → Gioco (giorno 2)

Cliccando di nuovo l'icona hack:
- Il calendario si aggiorna a DAY 2
- Si riaprono hack_session + exploit_runner
- Activity_log: se è aperta resta aperta e continua il log. Se il giocatore l'aveva chiusa, si riapre.
- Timer riparte, 2 simboli per hack, reward più alto
- Alla fine: stessa cosa, hack + exploit si chiudono, activity resta, wallet si aggiorna

### Giorno 2 end → Desktop

Come giorno 1 end, più:
- Compare l'**icona shop** tra le icone del desktop (novità giorno 2!)
- Il giocatore può cliccarci — per ora apre una finestra shop vuota/placeholder. L'implementazione dello shop verrà in un prompt successivo.

## Finestre — comportamento

### Tutte le finestre
- Hanno la **X** per chiudere
- Sono **trascinabili** (drag dalla barra titolo)

### hack_session
- Si apre cliccando l'icona hack
- Si chiude quando il timer scade OPPURE se il giocatore clicca la X (= come se il tempo fosse finito, il giorno finisce)
- Sempre in primo piano

### exploit_runner
- Si apre automaticamente con hack_session
- Si chiude automaticamente con hack_session
- La X non è accessibile (coperta da hack_session) — non serve gestire la chiusura manuale
- Pura animazione, non serve al giocatore

### activity_log
- Si apre automaticamente col primo hack
- Resta aperta quando hack si chiude
- Se il giocatore la chiude con X, resta chiusa
- Riapribile dall'icona sul desktop (compare a fine giorno 1)
- Il log è persistente — non si cancella tra un giorno e l'altro, continua a scorrere

### wallet
- Widget (non finestra con X), compare a fine giorno 1
- Sempre visibile una volta comparso
- Si aggiorna con animazione contatore a fine ogni giorno

### cal
- Widget, sempre visibile
- Si aggiorna quando il giocatore apre hack (= nuovo giorno)

## Day-end: eliminato

Non esiste più la schermata day-end come overlay. Il "day-end" è semplicemente il desktop con le finestre aggiornate. Il report è: wallet aggiornato + riga totale nell'activity_log.

## Timer

- Visibile solo durante l'hack (quando hack_session è aperta)
- Quando hack si chiude, il timer sparisce
- Sul desktop non c'è timer

## Regole generali di coding

- **Max ~150 righe per file**.
- **Test**: far girare `node --test 'test/*.test.js'` a fine lavoro.
- **Commit e push** a fine lavoro. Poi push su itch: `bash tools/build-itch.sh --push`
- **Cancella questo file** (`docs/prompt-v2-desktop-hub.md`) dopo aver completato tutto e committato.
