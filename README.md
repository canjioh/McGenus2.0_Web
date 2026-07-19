# McGenus Web — Release Beta 2026

Analisi topologica di strutture RNA nel browser: **genus**, **genus trace**,
**fingerprint matrix** e i diagrammi (ad archi, a disco, classico, a doppia linea).

**→ [Apri l'applicazione](https://canjioh.github.io/McGenus2.0_Web/)**

Sviluppato originariamente in C++ da
[Bon, Micheletti e Orland (2012)](https://doi.org/10.1093/nar/gks1204), sulla base
della teoria dei modelli a matrici di Orland e Zee; aggiornato e adattato per
l'analisi topologica comparata da
[Cangiotti e Grasso (2025)](https://doi.org/10.1007/s10441-025-09500-9).

---

## Cosa gira dove

| funzione | dove gira | tempi |
|---|---|---|
| genus, genus trace, fingerprint, genus a due punti | JavaScript, nel browser | istantaneo |
| i quattro diagrammi | JavaScript, nel browser | istantaneo |
| import di ct / bpseq / dot-bracket / FASTA | JavaScript, nel browser | istantaneo |
| **predizione della struttura** | **codice Python originale, via Pyodide** | secondi–minuti |

La distinzione conta: l'analisi topologica non richiede il ripiegamento, quindi
è riscritta in JavaScript ed è immediata. La predizione invece esegue il
**pacchetto Python vero**, compilato in WebAssembly da Pyodide — non una
riscrittura approssimata, quindi i risultati sono quelli di McGenus.

Verificato: sulla sequenza campione la pagina restituisce `F = −17,547`,
`genus = 1`, cioè esattamente i valori del McGenus originale in C++.

## Lingue

Sito bilingue **italiano / inglese**, con il pulsante di cambio lingua in alto a
destra su ogni pagina. La scelta viene ricordata fra le visite; al primo accesso
si adatta alla lingua del browser.

I testi stanno tutti in `js/i18n.js`, in un unico dizionario: le pagine HTML
esistono in una sola copia e i testi traducibili portano l'attributo
`data-i18n="chiave"`. Duplicare i file avrebbe garantito che le due versioni
prima o poi divergessero.

Per aggiungere o correggere una traduzione basta modificare `js/i18n.js`: non
serve toccare l'HTML.

## Pagine

| file | contenuto |
|---|---|
| `index.html` | pagina iniziale: grafica, spiegazione del genus, accesso al software e alla bibliografia |
| `app.html` | l'applicazione |
| `bibliografia.html` | 39 riferimenti teorici e computazionali, dal 1974 al 2025 |
| `test.html` | 15 controlli del motore topologico contro i valori del C++ |

## Struttura

```
index.html              pagina iniziale
app.html                applicazione
bibliografia.html       bibliografia
test.html               verifica del motore
mcgenus.zip             motore Python per Pyodide
aggiorna_motore.py      rigenera mcgenus.zip dal pacchetto Python
js/
  genus.js              genus, genus trace, fingerprint
  formats.js            lettura/scrittura ct, bpseq, dot-bracket, FASTA
  diagrams.js           i quattro diagrammi in SVG
  fold.js               interfaccia verso il worker
  fold-worker.js        worker: Pyodide + pacchetto Python
  app.js                logica dell'interfaccia
```

Nessuna dipendenza da installare, nessun passo di build: è un sito statico.
Pyodide viene scaricato dalla CDN solo quando si chiede una predizione.

## Limiti

* **Predizione limitata a 250 nt** (`MAX_FOLD` in `js/app.js`). Oltre, i tempi nel
  browser non sono ragionevoli: conviene il pacchetto Python in locale.
* **Prima predizione: ~15 MB** di download (Pyodide + numpy), poi in cache.
  L'analisi topologica non paga nulla di tutto ciò.
* L'interruzione della predizione abbatte il worker: Python non è interrompibile
  dall'esterno a metà esecuzione, quindi alla richiesta successiva Pyodide viene
  ricaricato (dalla cache, quindi in fretta).

## Sviluppo

Per provare in locale serve un server: aprendo i file con doppio clic i moduli
JavaScript vengono bloccati dal browser.

```bash
python -m http.server 8000
# poi http://localhost:8000
```

Se modifichi il pacchetto Python, rigenera il motore e ricommittalo:

```bash
python aggiorna_motore.py
git add mcgenus.zip && git commit -m "aggiorna il motore" && git push
```

## Pubblicazione

Sito statico servito da GitHub Pages dalla **radice** del repository
(*Settings → Pages → Deploy from a branch → main → `/ (root)`*).
