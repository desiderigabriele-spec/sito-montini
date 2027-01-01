# sito-montini

Sito di Montini Luigino, idraulico a Sesto San Giovanni: https://luigi-idraulico.it

Sito statico senza passaggi di compilazione: quello che c'è nel ramo `main` va online su Vercel così com'è.

## Pagine

| Indirizzo | File |
|---|---|
| `/` | `index.html` (stile dentro la pagina) |
| `/pronto-intervento-idraulico/` e le altre pagine dei servizi | `<nome>/index.html` + `pagine.css` |
| `/zone-servite/`, `/chi-sono/` | `<nome>/index.html` + `pagine.css` |
| `/privacy.html` | `privacy.html` |
| pagina non trovata | `404.html` |

Intestazione, menu, piè di pagina e barra dei contatti sono uguali in tutte le pagine.
In `index.html` il loro stile è copiato dentro `<style>`; nelle altre pagine arriva da `pagine.css`.
Se cambi una delle due copie, cambia anche l'altra.

## Script

- `site.js`: menu, carosello delle foto, ingrandimento delle foto, animazioni
- `cookie-consent.js`: banner dei cookie e Consent Mode (Google Tag Manager e Pixel Meta partono solo con il consenso)
- `lead-form.js`, `lead-popup.js`: modulo per chiedere il preventivo
- `apps-script/Code.gs`: riceve le richieste del modulo (Google Apps Script). Le chiavi stanno nelle proprietà dello script, mai in questi file.

## File per motori di ricerca e assistenti AI

- `robots.txt`: tutto il sito è leggibile, esclusa la cartella `ads/`
- `sitemap.xml`: elenco delle pagine
- `llms.txt`: riassunto dell'attività in testo semplice
- `vercel.json`: indirizzi con la barra finale, durata della cache, reindirizzamenti
- `f409301210804f8bd869bdb14821247b.txt`: chiave IndexNow (serve ad avvisare Bing delle pagine nuove)

## Quando aggiungi o togli una pagina

Aggiorna `sitemap.xml`, `llms.txt`, il menu e il piè di pagina di tutte le pagine.
