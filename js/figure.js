/*
 * Figure della pagina iniziale.
 *
 * Non sono illustrazioni: ogni figura è costruita dagli stessi moduli che
 * fanno il calcolo (genus.js), quindi i valori mostrati sono quelli veri.
 */

import { genusOfArcs, genusTrace, fingerprintMatrix } from "./genus.js?v=5e2922f1";

const BLU = "#0072B2", ARA = "#D55E00", GRIGIO = "var(--mcg-backbone,#9aa0a6)";

const incrocia = (p, q) => (p[0] < q[0] && q[0] < p[1] && p[1] < q[1]) ||
                           (q[0] < p[0] && p[0] < q[1] && q[1] < p[1]);

/**
 * Colorazione greedy del grafo degli incroci.
 * Il criterio "incrocia qualcosa" appiattisce: in una struttura con due
 * pseudonodi consecutivi ogni corda incrocia qualcosa e finirebbe dello stesso
 * colore. Col livello, le eliche che non si incrociano fra loro lo condividono
 * e l'alternanza rende leggibile l'interlacciamento.
 */
function livelli(pairs) {
  const lv = new Map();
  for (const p of pairs) {
    const usati = new Set();
    for (const [k, v] of lv) if (incrocia(p, k.split(",").map(Number))) usati.add(v);
    let l = 0;
    while (usati.has(l)) l++;
    lv.set(p.join(","), l);
  }
  return lv;
}

const svg = (w, h, corpo, extra = "") =>
  `<svg viewBox="0 0 ${w} ${h}" width="100%" ${extra} aria-hidden="true"
        style="display:block;overflow:visible">${corpo}</svg>`;

/** Diagramma ad archi compatto; colora di arancio gli archi che ne incrociano altri. */
function archi(pairs, n, W = 300, H = 74, sw = 1.9) {
  const m = 8, iw = W - 2 * m, passo = iw / Math.max(n - 1, 1);
  const base = H - 12;
  const X = i => m + i * passo;
  const lv = livelli(pairs);
  let s = `<line x1="${X(0)}" y1="${base}" x2="${X(n-1)}" y2="${base}"
            stroke="${GRIGIO}" stroke-width="1.3"/>`;
  for (const p of pairs) {
    const inc = lv.get(p.join(",")) % 2 === 1;
    const xa = X(p[0]), xb = X(p[1]);
    const h = Math.min((xb - xa) / 2, base - 8);
    s += `<path d="M ${xa} ${base} Q ${(xa+xb)/2} ${base-2*h} ${xb} ${base}"
           fill="none" stroke="${inc ? ARA : BLU}" stroke-width="${sw}"
           stroke-linecap="round" opacity="${inc ? 1 : .8}"/>`;
  }
  for (let i = 0; i < n; i++)
    s += `<circle cx="${X(i)}" cy="${base}" r="1.7" fill="${GRIGIO}"/>`;
  return svg(W, H, s);
}

/** 01 — struttura annidata: nessun incrocio, genus 0. */
export function figNidificata() {
  const p = [[0,11],[1,10],[2,9],[4,8]];
  return { svg: archi(p, 12), genus: genusOfArcs(p, 12) };
}

/** 02 — pseudonodo su toro: archi che si incrociano, genus 1. */
export function figPseudonodo() {
  const p = [[0,6],[1,7],[3,10],[4,11]];
  const diag = archi(p, 12, 190, 74);
  // toro schematico: il manico che serve a districare l'intreccio
  const toro = svg(96, 74, `
    <ellipse cx="48" cy="37" rx="40" ry="25" fill="none" stroke="${ARA}" stroke-width="1.9"/>
    <path d="M28 33 q20 15 40 0" fill="none" stroke="${ARA}" stroke-width="1.7"/>
    <path d="M31 36 q17 -11 34 0" fill="none" stroke="${ARA}" stroke-width="1.7"/>`);
  return { svg: `<div style="display:flex;align-items:center;gap:14px">
      <div style="flex:1.6">${diag}</div><div style="flex:1">${toro}</div></div>`,
    genus: genusOfArcs(p, 12) };
}

/** 03 — genus trace: il grafico a gradini della struttura d'esempio. */
export function figTrace(pairs, n) {
  const tr = genusTrace(pairs, n);
  const W = 300, H = 74, m = 8, iw = W - 2*m, ih = H - 22;
  const gmax = Math.max(1, ...tr);
  const X = i => m + i * iw / Math.max(n-1,1);
  const Y = g => 8 + ih - (g/gmax)*ih;
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = X(i), y = Y(tr[i]);
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)} `
                 : `L ${x.toFixed(1)} ${Y(tr[i-1]).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  let s = "";
  for (let g = 0; g <= gmax; g++)
    s += `<line x1="${m}" y1="${Y(g)}" x2="${W-m}" y2="${Y(g)}"
           stroke="var(--line)" stroke-width="1"/>`;
  s += `<path d="${d}" fill="none" stroke="${BLU}" stroke-width="2.1"/>`;
  // marca il gradino: lì si chiude lo pseudonodo
  const salto = tr.findIndex((v,i) => i>0 && v>tr[i-1]);
  if (salto > 0)
    s += `<line x1="${X(salto)}" y1="4" x2="${X(salto)}" y2="${H-14}"
           stroke="${ARA}" stroke-width="1.3" stroke-dasharray="3 3"/>`;
  return { svg: svg(W, H, s), fine: tr[tr.length-1] };
}

/** 04 — fingerprint: mini mappa triangolare. */
export function figFingerprint(pairs, n) {
  const G = fingerprintMatrix(pairs, n);
  let gmax = 0;
  for (const r of G) for (const v of r) if (v > gmax) gmax = v;
  const lato = 74, cell = lato / n;
  let s = `<rect width="${lato}" height="${lato}" fill="var(--bg)"/>`;
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
    const t = gmax ? G[i][j]/gmax : 0;
    const c = G[i][j] === 0 ? "var(--line)"
      : `rgb(${Math.round(0+(213-0)*t)},${Math.round(114+(94-114)*t)},${Math.round(178+(0-178)*t)})`;
    s += `<rect x="${(j*cell).toFixed(2)}" y="${(i*cell).toFixed(2)}"
           width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="${c}"/>`;
  }
  return { svg: svg(lato, lato, s, 'style="display:block;width:74px;height:74px"'), gmax };
}

/** 05 — confronto predetto / sperimentale (dati del paper 2025). */
export function figConfronto(etichette) {
  const dati = [
    { et: etichette.pred, v: 0.9, c: BLU },
    { et: etichette.sper, v: 4.3, c: ARA },
  ];
  const W = 300, H = 84, max = 5;
  let s = "";
  dati.forEach((d, k) => {
    const y = 14 + k * 34, w = (d.v / max) * (W - 92);
    s += `<text x="0" y="${y+4}" font-size="10.5" fill="var(--muted)"
           font-family="ui-monospace,monospace">${d.et}</text>`;
    s += `<rect x="78" y="${y-7}" width="${w.toFixed(1)}" height="15" rx="2.5" fill="${d.c}"/>`;
    s += `<text x="${78+w+7}" y="${y+4}" font-size="11" fill="var(--ink)"
           font-family="ui-monospace,monospace">${d.v.toFixed(1)}</text>`;
  });
  return svg(W, H, s);
}


/** 00 — lo sviluppo che ordina le strutture per genus: g = 0, 1, 2 a confronto. */
export function figGerarchia() {
  const casi = [
    { p: [[0,7],[1,6],[2,5]], n: 8 },                       // annidata
    { p: [[0,4],[2,6]],       n: 8 },                       // pseudonodo
    { p: [[0,4],[2,6],[8,12],[10,14]], n: 16 },             // due pseudonodi
  ];
  const celle = casi.map(c => {
    const g = genusOfArcs(c.p, c.n);
    return `<div style="flex:1;min-width:0">
        ${archi(c.p, c.n, 150, 52, 1.7)}
        <div style="font:11px ui-monospace,monospace;color:var(--muted);
             margin-top:6px;text-align:center">N<sup>−2·${g}</sup> · g = ${g}</div>
      </div>`;
  }).join("");
  return `<div style="display:flex;gap:12px;align-items:flex-start">${celle}</div>`;
}


/**
 * Copertina: diagramma a disco su grande formato.
 * Le corde che si intersecano sono in arancio — la topologia si legge a colpo
 * d'occhio, senza bisogno di didascalie.
 */
export function figCopertina(pairs, n, size = 520) {
  const cx = size / 2, cy = size / 2, R = size / 2 - 26;
  const pt = i => {
    const a = -Math.PI / 2 + 2 * Math.PI * i / Math.max(n, 1);
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const lv = livelli(pairs);
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none"
            stroke="#ffffff22" stroke-width="1.2"/>`;
  pairs.forEach((p, k) => {
    const inc = lv.get(p.join(",")) % 2 === 1;
    const [xa, ya] = pt(p[0]), [xb, yb] = pt(p[1]);
    let d = Math.abs(p[1] - p[0]) / n; d = Math.min(d, 1 - d);
    const pull = Math.max(1 - 1.6 * d, -0.1);
    const qx = cx + ((xa + xb) / 2 - cx) * pull;
    const qy = cy + ((ya + yb) / 2 - cy) * pull;
    s += `<path class="corda" style="--i:${k}" d="M ${xa.toFixed(1)} ${ya.toFixed(1)}
           Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${xb.toFixed(1)} ${yb.toFixed(1)}"
           fill="none" stroke="${inc ? ARA : BLU}" stroke-width="1.7"
           opacity="${inc ? .95 : .62}"/>`;
  });
  for (let i = 0; i < n; i++) {
    const [x, y] = pt(i);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#ffffff55"/>`;
  }
  return svg(size, size, s);
}
