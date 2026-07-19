/*
 * Interfaccia verso il worker del folding.
 *
 * Il worker carica Pyodide (~15 MB alla prima volta, poi in cache del browser)
 * ed esegue il pacchetto Python vero e proprio. L'interruzione avviene
 * terminando il worker: Python non e' interrompibile dall'esterno a meta'
 * esecuzione, quindi si abbatte il thread e si ricarica alla richiesta
 * successiva. Brutale ma immediato.
 */

let worker = null;
let inCorso = null;

function nuovoWorker() {
  worker = new Worker("./js/fold-worker.js");
  return worker;
}

/** True se Pyodide e' gia' stato scaricato in questa sessione. */
export function giaCaricato() {
  return worker !== null;
}

/**
 * Esegue il folding.
 * @param {string} sequenza
 * @param {object} parametri  {genpen, maxgenus, nsub, sph, move, fingerprint}
 * @param {object} callback   {stato, avanzamento}
 * @returns {Promise<object>} risultato di analyze_sequence().to_dict()
 */
export function fold(sequenza, parametri, callback = {}) {
  if (inCorso) return Promise.reject(new Error("Analisi già in corso."));
  if (!worker) nuovoWorker();

  return new Promise((risolvi, rifiuta) => {
    inCorso = { risolvi, rifiuta };
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.tipo === "stato") callback.stato && callback.stato(m.testo);
      else if (m.tipo === "avanzamento")
        callback.avanzamento && callback.avanzamento(m.frazione, m.fase);
      else if (m.tipo === "risultato") { inCorso = null; risolvi(m.dati); }
      else if (m.tipo === "errore") { inCorso = null; rifiuta(new Error(m.messaggio)); }
    };
    worker.onerror = (e) => {
      inCorso = null;
      rifiuta(new Error(e.message || "errore nel worker del folding"));
    };
    worker.postMessage({ tipo: "fold", sequenza, parametri });
  });
}

/** Interrompe l'analisi in corso abbattendo il worker. */
export function interrompi() {
  if (!worker) return false;
  worker.terminate();
  worker = null;
  if (inCorso) { inCorso.rifiuta(new Error("Analisi interrotta.")); inCorso = null; }
  return true;
}
