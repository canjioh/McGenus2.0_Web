/*
 * Lettura e scrittura dei formati RNA, in JavaScript.
 * Traduzione di mcgenus/io_formats.py e mcgenus/importers.py.
 */

const BASI = new Set(["A", "C", "G", "U"]);

const IUPAC_AMBIGUI = {
  N: "base non specificata", R: "purina (A o G)", Y: "pirimidina (C o U)",
  S: "C o G", W: "A o U", K: "G o U", M: "A o C", B: "C, G o U",
  D: "A, G o U", H: "A, C o U", V: "A, C o G", X: "xantosina",
  I: "inosina", F: "fluorouridina",
};

export const PARENTESI = [["(", ")"], ["[", "]"], ["{", "}"], ["!", "?"], ["+", "-"]];
const APERTE = new Map(PARENTESI.map(([o], k) => [o, k]));
const CHIUSE = new Map(PARENTESI.map(([, c], k) => [c, k]));

export function pulisciSequenza(raw) {
  let out = "";
  for (const ch of raw) {
    let c = ch.toUpperCase();
    if (c === "T") c = "U";
    if (BASI.has(c)) out += c;
  }
  return out;
}

/** Controlla una sequenza e spiega cosa non va (come validate_sequence). */
export function validaSequenza(raw) {
  const seq = pulisciSequenza(raw);
  const problemi = [];
  const ambigui = new Map(), ignoti = new Map();
  for (const ch of raw) {
    const c = ch.toUpperCase();
    if (BASI.has(c) || c === "T" || /\s/.test(ch)) continue;
    if (IUPAC_AMBIGUI[c]) ambigui.set(c, (ambigui.get(c) || 0) + 1);
    else ignoti.set(ch, (ignoti.get(ch) || 0) + 1);
  }
  if (ambigui.size) {
    const el = [...ambigui].map(([c, n]) => `${c} (${IUPAC_AMBIGUI[c]}) ×${n}`).join(", ");
    problemi.push(`Codici IUPAC ambigui trovati e scartati: ${el}. McGenus lavora `
      + `solo su A, C, G, U: sostituiscili con una base concreta `
      + `(nel paper N/X/F/M → A e V → G).`);
  }
  if (ignoti.size) {
    const el = [...ignoti].slice(0, 8).map(([c, n]) => `'${c}' ×${n}`).join(", ");
    problemi.push(`Caratteri non riconosciuti e scartati: ${el}.`);
  }
  if (!seq) problemi.push("Nessuna base valida (A, C, G, U) trovata nel testo.");
  return { sequenza: seq, problemi };
}

/** Controlla una stringa dot-bracket; ritorna la lista dei problemi. */
export function validaDotBracket(dbn) {
  const problemi = [];
  const pile = PARENTESI.map(() => []);
  const ignoti = new Map();
  for (let i = 0; i < dbn.length; i++) {
    const ch = dbn[i];
    if (ch === ".") continue;
    if (APERTE.has(ch)) pile[APERTE.get(ch)].push(i);
    else if (CHIUSE.has(ch)) {
      const k = CHIUSE.get(ch);
      if (!pile[k].length)
        problemi.push(`Parentesi '${ch}' chiusa senza apertura, in posizione ${i + 1}.`);
      else pile[k].pop();
    } else ignoti.set(ch, (ignoti.get(ch) || 0) + 1);
  }
  pile.forEach((st, k) => {
    if (st.length) {
      const pos = st.slice(0, 6).map(p => p + 1).join(", ");
      problemi.push(`${st.length} parentesi '${PARENTESI[k][0]}' aperte e mai chiuse `
        + `(posizioni ${pos}${st.length > 6 ? "…" : ""}).`);
    }
  });
  if (ignoti.size) {
    const el = [...ignoti].slice(0, 8).map(([c, n]) => `'${c}' ×${n}`).join(", ");
    problemi.push(`Simboli non validi nella struttura: ${el}. Ammessi: . ( ) [ ] { } ! ? + -`);
  }
  return problemi;
}

export function dotBracketToPairs(dbn) {
  const pile = PARENTESI.map(() => []);
  const pairs = [];
  for (let i = 0; i < dbn.length; i++) {
    const ch = dbn[i];
    if (APERTE.has(ch)) pile[APERTE.get(ch)].push(i);
    else if (CHIUSE.has(ch)) {
      const k = CHIUSE.get(ch);
      if (pile[k].length) pairs.push([pile[k].pop(), i]);
    }
  }
  return pairs;
}

/** Converte le coppie in dot-bracket assegnando i livelli come il C++. */
export function pairsToDotBracket(pairs, n) {
  const t = new Int32Array(n).fill(-1);
  for (let [a, b] of pairs) {
    if (a > b) { const x = a; a = b; b = x; }
    t[a] = b; t[b] = a;
  }
  const annote = new Array(n).fill(".");
  const pile = PARENTESI.map(() => []);
  for (let i = 0; i < n; i++) {
    if (t[i] === -1) continue;
    if (t[i] > i) {
      for (let j = 0; j < PARENTESI.length; j++) {
        if (!pile[j].length || t[i] < pile[j][pile[j].length - 1]) {
          annote[i] = PARENTESI[j][0];
          annote[t[i]] = PARENTESI[j][1];
          pile[j].push(t[i]);
          break;
        }
      }
    } else {
      for (let j = 0; j < PARENTESI.length; j++) {
        if (pile[j].length && pile[j][pile[j].length - 1] === i) { pile[j].pop(); break; }
      }
    }
  }
  return annote.join("");
}

// --- parser dei formati scaricati dai database ---------------------------

export function parseFasta(testo) {
  const rec = [];
  let nome = "", desc = "", buf = [];
  const flush = () => {
    if (buf.length || nome) {
      const s = pulisciSequenza(buf.join(""));
      if (s) rec.push({ nome: nome || `record_${rec.length + 1}`, sequenza: s, descrizione: desc });
    }
  };
  for (const riga of testo.split("\n")) {
    const l = riga.trim();
    if (!l) continue;
    if (l.startsWith(">") || l.startsWith(";")) {
      flush();
      const h = l.slice(1).trim();
      const sp = h.indexOf(" ");
      nome = sp < 0 ? h : h.slice(0, sp);
      desc = sp < 0 ? "" : h.slice(sp + 1);
      buf = [];
    } else buf.push(l);
  }
  flush();
  return rec;
}

function parseColonne(testo, colBase, colPartner, minCampi) {
  const basi = [], pairs = [];
  let visto = false;
  for (const riga of testo.split("\n")) {
    const p = riga.trim().split(/\s+/);
    if (p.length < minCampi) continue;
    const i = parseInt(p[0], 10), j = parseInt(p[colPartner], 10);
    if (!Number.isInteger(i) || !Number.isInteger(j)) continue;
    const b = (p[colBase] || "").toUpperCase();
    if (b.length !== 1) continue;
    visto = true;
    basi.push(BASI.has(b) ? b : "A");
    if (j > 0 && j > i) pairs.push([i - 1, j - 1]);
  }
  return visto ? { sequenza: basi.join(""), pairs } : null;
}

export const parseBpseq = t => parseColonne(t, 1, 2, 3);
export const parseCt = t => parseColonne(t, 1, 4, 6);

/** Riconosce il formato dal contenuto (non dall'estensione). */
export function riconosci(testo, nomeFile = "") {
  const est = (nomeFile.match(/\.[^.]+$/) || [""])[0].toLowerCase();
  const s = testo.trim();
  if (!s) return { tipo: "vuoto", record: [] };

  if (s.startsWith(">") || [".fa", ".fasta", ".fna"].includes(est)) {
    const r = parseFasta(testo);
    if (r.length) return { tipo: "fasta", record: r };
  }
  if (est === ".bpseq" || !est || est === ".txt") {
    const r = parseBpseq(testo);
    if (r && r.sequenza.length > 1)
      return { tipo: "bpseq", record: [{ nome: "bpseq", ...r }] };
  }
  if (est === ".ct" || !est || est === ".txt") {
    const r = parseCt(testo);
    if (r && r.sequenza.length > 1)
      return { tipo: "ct", record: [{ nome: "ct", ...r }] };
  }
  // dot-bracket, eventualmente preceduto dalla sequenza
  const righe = s.split("\n").map(x => x.trim()).filter(Boolean);
  const dbn = righe.find(l => /^[().\[\]{}!?+\-]+$/.test(l));
  if (dbn) {
    const problemi = validaDotBracket(dbn);
    if (problemi.length) throw new Error("Struttura dot-bracket non valida. " + problemi.join(" "));
    const sq = righe.find(l => l !== dbn && /^[ACGUTNacgutn]+$/.test(l)) || "";
    const seq = pulisciSequenza(sq);
    if (seq && seq.length !== dbn.length)
      throw new Error(`Sequenza e struttura hanno lunghezze diverse: `
        + `${seq.length} basi contro ${dbn.length} simboli.`);
    return { tipo: "dot-bracket", record: [{ nome: "dot-bracket",
      sequenza: seq || "N".repeat(dbn.length), pairs: dotBracketToPairs(dbn) }] };
  }
  const seq = pulisciSequenza(testo);
  if (seq) return { tipo: "sequenza", record: [{ nome: nomeFile || "sequenza", sequenza: seq }] };
  return { tipo: "sconosciuto", record: [] };
}

// --- esportazione ---------------------------------------------------------

export function toBpseq(seq, pairs) {
  const n = seq.length;
  const t = new Int32Array(n);
  for (const [a, b] of pairs) { t[a] = b + 1; t[b] = a + 1; }
  let out = "";
  for (let i = 0; i < n; i++) out += `${i + 1}  ${seq[i]}  ${t[i]}\n`;
  return out;
}

export function toCt(seq, pairs, energia) {
  const n = seq.length;
  const t = new Int32Array(n);
  for (const [a, b] of pairs) { t[a] = b + 1; t[b] = a + 1; }
  let out = `ENERGY = ${energia ?? ""} \n`;
  for (let i = 0; i < n; i++)
    out += `${i + 1}  ${seq[i]}  ${i}  ${i + 2}  ${t[i]}  ${i + 1}\n`;
  return out;
}
