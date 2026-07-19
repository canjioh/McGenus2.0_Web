/*
 * Motore topologico di McGenus, in JavaScript.
 *
 * Traduzione diretta di mcgenus/topology.py, a sua volta port delle routine
 * Initialise_Topo / Update_Topo_Add / Update_Topo_Remove / DG_Add / DG_Remove
 * del McGenus originale in C++ (genre.cpp, McGenus.c).
 *
 * Gira interamente nel browser: genus, genus trace e fingerprint matrix non
 * richiedono il folding, quindi non serve alcun calcolo lato server.
 *
 * Riferimenti:
 *   Bon, Micheletti, Orland (2012), Nucleic Acids Research.
 *   Cangiotti & Grasso (2025), Acta Biotheoretica 73:11 (trace, fingerprint).
 */

export const FORBIDDEN = 10000;

/** Calcolo incrementale del genus di un diagramma ad archi. */
export class GenusEngine {
  constructor(nResidues) {
    this.lSeq = 2 * nResidues;
    this.topo = new Int32Array(this.lSeq + 1);
    this.precedentE1 = 0;
    this.precedentE2 = 0;
    this.initialise();
  }

  initialise() {
    this.topo.fill(-1);
    this.topo[this.lSeq] = this.lSeq + 1;
    this.precedentE1 = 0;
    this.precedentE2 = 0;
  }

  /* Update_Topo_Add — richiede che dgAdd sia stata chiamata subito prima,
     perche' usa precedentE1/precedentE2 da essa impostati. */
  updateAdd(e1, e2) {
    const topo = this.topo;
    topo[e1] = e2 + 1;
    topo[e2] = e1 + 1;
    if (this.precedentE1 === this.precedentE2) {
      topo[e1 + 1] = e2;
      topo[e2 + 1] = topo[this.precedentE1];
      topo[this.precedentE1] = e1;
      return;
    }
    topo[e1 + 1] = topo[this.precedentE1];
    topo[this.precedentE1] = e1;
    topo[e2 + 1] = topo[this.precedentE2];
    topo[this.precedentE2] = e2;
  }

  /* DG_Add — incremento di genus (0 o 1), oppure FORBIDDEN se la corda
     produce la topologia proibita ABCABC in un singolo passo. */
  dgAdd(e1, e2) {
    const topo = this.topo;
    const lSeq = this.lSeq;

    let i = topo[lSeq] + 1;
    this.precedentE1 = lSeq;

    while (i < e1) {
      this.precedentE1 = i;
      i = topo[i] + 1;
    }
    if (i > e2) {
      this.precedentE2 = this.precedentE1;
      return 0;
    }

    const d1 = i - 1;
    let d2 = i;
    let droiteABattre = lSeq + 1;
    let gaucheABattre = e1;
    let milieu = false;

    while (i < e2) {
      d2 = i;
      if (topo[i - 1] > e2) {
        if (topo[i - 1] > droiteABattre) return FORBIDDEN;
        milieu = true;
        droiteABattre = topo[i - 1];
      } else if (topo[i - 1] < e1) {
        if (topo[i - 1] > gaucheABattre) return FORBIDDEN;
        if (milieu) return FORBIDDEN;
        gaucheABattre = topo[i - 1];
      }
      i = topo[i] + 1;
    }
    this.precedentE2 = d2;

    i = topo[d1];
    while (i !== lSeq + 1 && i !== this.precedentE2 && i !== d1) i = topo[i];

    if (i !== this.precedentE2) {
      if (i === d1) return 1;
      i = topo[lSeq];
      while (i !== this.precedentE2 && i !== d1) i = topo[i];
      if (i !== this.precedentE2) return 1;
    }
    return 0;
  }

  /** Aggiunge l'arco fra i residui a<b; ritorna l'incremento di genus. */
  addArc(a, b) {
    const e1 = 2 * a, e2 = 2 * b;
    const dg = this.dgAdd(e1, e2);
    if (dg >= FORBIDDEN) return FORBIDDEN;
    this.updateAdd(e1, e2);
    return dg;
  }
}

/** Archi in forma (min,max), senza duplicati, ordinati. */
export function normaliseArcs(arcs) {
  const seen = new Set();
  const out = [];
  for (const arc of arcs) {
    let a = arc[0] | 0, b = arc[1] | 0;
    if (a === b) continue;
    if (a > b) { const t = a; a = b; b = t; }
    const key = a * 100000 + b;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push([a, b]);
  }
  out.sort((p, q) => (p[0] - q[0]) || (p[1] - q[1]));
  return out;
}

/**
 * Genus del diagramma ad archi (coppie di residui 0-based).
 * Equivale a sommare gli incrementi di DG_Add su tutte le corde.
 */
export function genusOfArcs(arcs, nResidues) {
  const pairs = normaliseArcs(arcs);
  const eng = new GenusEngine(nResidues);
  let genus = 0;
  for (const [a, b] of pairs) {
    const dg = eng.addArc(a, b);
    if (dg >= FORBIDDEN) return genusRobust(pairs, nResidues);
    genus += dg;
  }
  return genus;
}

/**
 * Ripiego indipendente dall'ordine: conta le componenti di bordo del grafo a
 * nastro e applica Eulero, chi = V - E + F = 2 - 2g. Serve solo nei rari casi
 * in cui l'inserimento incrementale attiva la sentinella ABCABC.
 */
export function genusRobust(pairs, nResidues) {
  const endpoints = [...new Set(pairs.flat())].sort((a, b) => a - b);
  if (!endpoints.length) return 0;
  const idx = new Map(endpoints.map((p, k) => [p, k]));
  const m = endpoints.length;

  const nxt = new Map();
  const key = (k, s) => k + "|" + s;
  for (let k = 0; k + 1 < m; k++) {
    nxt.set(key(k, "R"), [k + 1, "L"]);
    nxt.set(key(k + 1, "L"), [k, "R"]);
  }
  nxt.set(key(0, "L"), [m - 1, "R"]);
  nxt.set(key(m - 1, "R"), [0, "L"]);
  for (const [a, b] of pairs) {
    const ka = idx.get(a), kb = idx.get(b);
    nxt.set(key(ka, "C"), [kb, "C"]);
    nxt.set(key(kb, "C"), [ka, "C"]);
  }
  const order = ["L", "C", "R"];
  const rot = ([k, s]) => [k, order[(order.indexOf(s) + 1) % 3]];

  const visited = new Set();
  let faces = 0;
  for (let k = 0; k < m; k++) {
    for (const s of order) {
      if (visited.has(key(k, s))) continue;
      faces++;
      let he = [k, s];
      while (!visited.has(key(he[0], he[1]))) {
        visited.add(key(he[0], he[1]));
        he = rot(nxt.get(key(he[0], he[1])));
      }
    }
  }
  const V = m, E = (m - 1) + 1 + pairs.length, F = faces;
  return Math.max(0, (2 - (V - E + F)) / 2);
}

/**
 * Genus trace g(i): genus della sotto-catena fra il primo e l'i-esimo residuo.
 * Accumulo incrementale: ogni arco entra una volta sola.
 */
export function genusTrace(arcs, nResidues) {
  const pairs = normaliseArcs(arcs);
  const byRight = Array.from({ length: nResidues }, () => []);
  for (const [a, b] of pairs) if (b < nResidues) byRight[b].push([a, b]);

  const eng = new GenusEngine(nResidues);
  const trace = [];
  let running = 0;
  const active = [];
  let fallback = false;
  for (let i = 0; i < nResidues; i++) {
    for (const [a, b] of byRight[i]) {
      active.push([a, b]);
      if (!fallback) {
        const dg = eng.addArc(a, b);
        if (dg >= FORBIDDEN) fallback = true;
        else running += dg;
      }
    }
    if (fallback) running = genusRobust(normaliseArcs(active), nResidues);
    trace.push(running);
  }
  return trace;
}

/**
 * Fingerprint matrix G = (g_ij): genus della sotto-catena fra i residui i e j.
 * Un motore per riga, ogni arco inserito una volta: O(n * archi).
 */
export function fingerprintMatrix(arcs, nResidues) {
  const pairs = normaliseArcs(arcs);
  const n = nResidues;
  const G = Array.from({ length: n }, () => new Int32Array(n));
  const starts = Array.from({ length: n }, () => []);
  for (const [a, b] of pairs) if (a >= 0 && a < n) starts[a].push([a, b]);

  for (let i = 0; i < n; i++) {
    const pending = [];
    for (let s = i; s < n; s++) pending.push(...starts[s]);
    pending.sort((p, q) => p[1] - q[1]);

    const eng = new GenusEngine(n);
    const active = [];
    let running = 0, fallback = false, ptr = 0;
    for (let j = i; j < n; j++) {
      while (ptr < pending.length && pending[ptr][1] <= j) {
        const [a, b] = pending[ptr];
        active.push([a, b]);
        if (!fallback) {
          const dg = eng.addArc(a, b);
          if (dg >= FORBIDDEN) fallback = true;
          else running += dg;
        }
        ptr++;
      }
      if (fallback) running = genusRobust(normaliseArcs(active), n);
      G[i][j] = running;
    }
  }
  return G;
}

/** Genus a due punti g(i,j): archi interamente contenuti in [i, j]. */
export function twoPointGenus(arcs, n, i, j) {
  if (j < i) { const t = i; i = j; j = t; }
  const inside = normaliseArcs(arcs).filter(([a, b]) => a >= i && b <= j);
  return genusOfArcs(inside, n);
}
