/*
 * Worker che esegue il folding col vero codice Python di McGenus, via Pyodide.
 *
 * Gira in un thread separato: un'analisi da decine di secondi sul thread
 * principale congelerebbe la pagina, senza avanzamento ne' possibilita' di
 * interrompere.
 *
 * Messaggi in ingresso:
 *   {tipo:"init"}                        carica Pyodide e il pacchetto
 *   {tipo:"fold", sequenza, parametri}   esegue l'analisi
 * Messaggi in uscita:
 *   {tipo:"stato", testo}    {tipo:"avanzamento", frazione, fase}
 *   {tipo:"risultato", dati} {tipo:"errore", messaggio}
 */

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

let pyodide = null;
let pronto = false;

async function init() {
  if (pronto) return;
  post("stato", "scaricamento di Pyodide…");
  importScripts(PYODIDE_CDN + "pyodide.js");
  pyodide = await loadPyodide({ indexURL: PYODIDE_CDN });

  // numpy rende il Monte Carlo ~4x piu' rapido, con risultati identici.
  // Se non si carica si prosegue: il codice ha gia' il ripiego in Python puro.
  post("stato", "caricamento di numpy…");
  try {
    await pyodide.loadPackage("numpy");
  } catch (e) {
    post("stato", "numpy non disponibile, si prosegue senza");
  }

  post("stato", "caricamento di McGenus…");
  // Attenzione: dentro un worker gli URL relativi si risolvono rispetto allo
  // script del worker (/js/), non rispetto alla pagina. Serve risalire di uno.
  const url = new URL("../mcgenus.zip", self.location.href).href;
  const risposta = await fetch(url);
  if (!risposta.ok)
    throw new Error(`mcgenus.zip non trovato (${risposta.status}) in ${url}. `
      + `Rigeneralo con: python docs/build.py`);
  const buf = await risposta.arrayBuffer();
  // se il server risponde con una pagina d'errore il buffer non e' uno zip:
  // meglio dirlo chiaramente che lasciare un "is not a zip file" di shutil
  const firma = new Uint8Array(buf.slice(0, 2));
  if (firma[0] !== 0x50 || firma[1] !== 0x4b)
    throw new Error(`Il file scaricato da ${url} non è un archivio zip `
      + `(${buf.byteLength} byte).`);
  await pyodide.unpackArchive(buf, "zip");
  pyodide.runPython(`
import sys
sys.path.insert(0, "/")
  `);
  pronto = true;
  post("stato", "pronto");
}

function post(tipo, x) {
  if (tipo === "stato") self.postMessage({ tipo, testo: x });
  else self.postMessage({ tipo, ...x });
}

async function fold(sequenza, p) {
  await init();

  // callback di avanzamento chiamata dal Python
  const avanzamento = (frazione, fase) =>
    self.postMessage({ tipo: "avanzamento", frazione, fase });
  self.avanzamento = avanzamento;
  pyodide.globals.set("js_avanzamento", avanzamento);
  pyodide.globals.set("seq_in", sequenza);
  pyodide.globals.set("par", pyodide.toPy(p));

  const codice = `
import json
from mcgenus.pipeline import analyze_sequence

def _prog(frac, fase="montecarlo"):
    js_avanzamento(float(frac), str(fase))

res = analyze_sequence(
    seq_in,
    genus_penalty=par["genpen"],
    max_genus=par["maxgenus"],
    n_suboptimal=par["nsub"],
    steps_per_helix=par["sph"],
    move=par["move"],
    with_fingerprint=par["fingerprint"],
    with_trace=True,
    with_ensemble=True,
    on_progress=_prog,
)
json.dumps(res.to_dict())
`;
  const jsonStr = await pyodide.runPythonAsync(codice);
  self.postMessage({ tipo: "risultato", dati: JSON.parse(jsonStr) });
}

self.onmessage = async (ev) => {
  const m = ev.data;
  try {
    if (m.tipo === "init") { await init(); self.postMessage({ tipo: "pronto" }); }
    else if (m.tipo === "fold") await fold(m.sequenza, m.parametri);
  } catch (e) {
    self.postMessage({ tipo: "errore", messaggio: String(e && e.message || e) });
  }
};
