/*
 * Diagrammi delle strutture RNA, nelle versioni usate in Cangiotti & Grasso (2025).
 * Traduzione di mcgenus/diagrams.py. Produce SVG, senza dipendenze.
 *
 *   arc         diagramma ad archi / stretching (Fig. 4a)
 *   disk        diagramma a disco, corde su cerchio (Fig. 4b)
 *   classical   diagramma classico, layout rilassato a molle (Fig. 3)
 *   doubleLine  notazione a doppia linea, fatgraph (per chi = V - E + F)
 */

const COLORI = ["#2f6fb2", "#c8582a", "#3f9a5c", "#8a5cb8", "#b8892f", "#557"];

function norm(pairs) {
  return pairs.map(([a, b]) => (a <= b ? [a, b] : [b, a]))
              .sort((p, q) => (p[0] - q[0]) || (p[1] - q[1]));
}

/** Colorazione greedy del grafo degli incroci: archi che si incrociano
    ricevono colori diversi, così i pseudonodi si distinguono a colpo d'occhio. */
function livelli(pairs) {
  const incrocia = (p, q) =>
    (p[0] < q[0] && q[0] < p[1] && p[1] < q[1]) ||
    (q[0] < p[0] && p[0] < q[1] && q[1] < p[1]);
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

function passoTacche(n) {
  for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 500]) if (n / s <= 14) return s;
  return 1000;
}

const svgApri = (w, h, titolo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" `
  + `width="100%" role="img" aria-label="${titolo}">`;

// --- 1) diagramma ad archi -------------------------------------------------
export function arcDiagram(pairs, n, seq = "", opt = {}) {
  const ps = norm(pairs), lv = livelli(ps);
  const W = opt.width || 900, margine = 26;
  const span = Math.max(W - 2 * margine, 10);
  const passo = span / Math.max(n - 1, 1);
  const maxSpan = ps.length ? Math.max(...ps.map(([a, b]) => b - a)) : 1;
  const alto = Math.max(60, maxSpan * passo * 0.42 + 30);
  const base = alto + 26, H = base + 44;
  const X = i => margine + i * passo;
  const mostraBasi = n <= 120;

  let s = svgApri(W, H, "Diagramma ad archi");
  s += `<line x1="${X(0)}" y1="${base}" x2="${X(n-1)}" y2="${base}" `
     + `stroke="var(--mcg-backbone,#7b8086)" stroke-width="1.6"/>`;
  for (const [a, b] of ps) {
    const c = COLORI[lv.get([a,b].join(",")) % COLORI.length];
    const xa = X(a), xb = X(b);
    const h = Math.min((xb - xa) / 2, (b - a) * passo * 0.42);
    s += `<path d="M ${xa.toFixed(2)} ${base} Q ${((xa+xb)/2).toFixed(2)} `
       + `${(base - 2*h).toFixed(2)} ${xb.toFixed(2)} ${base}" fill="none" `
       + `stroke="${c}" stroke-width="1.7" opacity=".9" stroke-linecap="round"/>`;
  }
  if (mostraBasi) {
    for (let i = 0; i < n; i++)
      s += `<circle cx="${X(i).toFixed(2)}" cy="${base}" r="2.1" fill="var(--mcg-base,#3a3f45)"/>`;
    if (seq && n <= 90)
      for (let i = 0; i < n; i++)
        s += `<text x="${X(i).toFixed(2)}" y="${base+16}" font-size="9" `
           + `text-anchor="middle" fill="var(--mcg-label,#5a6067)" `
           + `font-family="ui-monospace,monospace">${seq[i] || "N"}</text>`;
  }
  const t = passoTacche(n);
  for (let i = 0; i < n; i += t)
    s += `<text x="${X(i).toFixed(2)}" y="${H-6}" font-size="9" text-anchor="middle" `
       + `fill="var(--mcg-label,#5a6067)" opacity=".65" `
       + `font-family="ui-monospace,monospace">${i+1}</text>`;
  return s + "</svg>";
}

// --- 2) diagramma a disco --------------------------------------------------
export function diskDiagram(pairs, n, seq = "", opt = {}) {
  const ps = norm(pairs), lv = livelli(ps);
  const size = opt.size || 620, cx = size / 2, cy = size / 2, R = size / 2 - 40;
  const pt = i => {
    const ang = -Math.PI / 2 + 2 * Math.PI * i / Math.max(n, 1);
    return [cx + R * Math.cos(ang), cy + R * Math.sin(ang)];
  };
  let s = svgApri(size, size, "Diagramma a disco");
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" `
     + `stroke="var(--mcg-backbone,#7b8086)" stroke-width="1.6"/>`;
  for (const [a, b] of ps) {
    const c = COLORI[lv.get([a,b].join(",")) % COLORI.length];
    const [xa, ya] = pt(a), [xb, yb] = pt(b);
    let d = Math.abs(b - a) / Math.max(n, 1);
    d = Math.min(d, 1 - d);
    const pull = Math.max(1 - 1.6 * d, -0.1);
    const qx = cx + ((xa + xb) / 2 - cx) * pull;
    const qy = cy + ((ya + yb) / 2 - cy) * pull;
    s += `<path d="M ${xa.toFixed(2)} ${ya.toFixed(2)} Q ${qx.toFixed(2)} `
       + `${qy.toFixed(2)} ${xb.toFixed(2)} ${yb.toFixed(2)}" fill="none" `
       + `stroke="${c}" stroke-width="1.6" opacity=".9"/>`;
  }
  if (n <= 200)
    for (let i = 0; i < n; i++) {
      const [x, y] = pt(i);
      s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="2.2" fill="var(--mcg-base,#3a3f45)"/>`;
    }
  if (seq && n <= 80)
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + 2 * Math.PI * i / Math.max(n, 1);
      const lx = cx + (R + 13) * Math.cos(ang), ly = cy + (R + 13) * Math.sin(ang);
      s += `<text x="${lx.toFixed(2)}" y="${(ly+3).toFixed(2)}" font-size="9" `
         + `text-anchor="middle" fill="var(--mcg-label,#5a6067)" `
         + `font-family="ui-monospace,monospace">${seq[i] || "N"}</text>`;
    }
  const [x0, y0] = pt(0);
  s += `<text x="${x0.toFixed(2)}" y="${(y0-10).toFixed(2)}" font-size="11" `
     + `text-anchor="middle" fill="var(--mcg-label,#5a6067)" opacity=".7">5'</text>`;
  return s + "</svg>";
}

// --- 3) diagramma classico (layout a molle) --------------------------------
export function classicalDiagram(pairs, n, seq = "", opt = {}) {
  const ps = norm(pairs);
  const size = opt.size || 680;
  const iter = opt.iterations || 420;
  const R0 = size / 3;
  const pos = [];
  for (let i = 0; i < n; i++) {
    const a = 2 * Math.PI * i / Math.max(n, 1);
    pos.push([size / 2 + R0 * Math.cos(a), size / 2 + R0 * Math.sin(a)]);
  }
  const dBB = 15, dBP = 13, kBB = 0.34, kBP = 0.30, kRep = 26;
  const molla = (disp, i, j, riposo, k) => {
    const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1];
    const d = Math.hypot(dx, dy);
    if (d < 1e-6) return;
    const f = k * (d - riposo), ux = dx / d, uy = dy / d;
    disp[i][0] += ux * f; disp[i][1] += uy * f;
    disp[j][0] -= ux * f; disp[j][1] -= uy * f;
  };
  const stride = n <= 220 ? 1 : Math.max(1, Math.floor(n / 220));
  for (let it = 0; it < iter; it++) {
    const cool = 1 - it / (iter * 1.25);
    const disp = Array.from({ length: n }, () => [0, 0]);
    for (let i = 0; i + 1 < n; i++) molla(disp, i, i + 1, dBB, kBB);
    for (const [a, b] of ps) molla(disp, a, b, dBP, kBP);
    for (let i = 0; i < n; i += stride) {
      const [xi, yi] = pos[i];
      for (let j = i + 2; j < n; j += stride) {
        let dx = pos[j][0] - xi, dy = pos[j][1] - yi;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1e-6) { dx = 0.01; dy = 0.01; d2 = 1e-4; }
        if (d2 > 9000) continue;
        const d = Math.sqrt(d2), f = kRep / d2, ux = dx / d, uy = dy / d;
        disp[i][0] -= ux * f; disp[i][1] -= uy * f;
        disp[j][0] += ux * f; disp[j][1] += uy * f;
      }
    }
    for (let i = 0; i < n; i++) {
      pos[i][0] += Math.max(-6, Math.min(6, disp[i][0])) * cool;
      pos[i][1] += Math.max(-6, Math.min(6, disp[i][1])) * cool;
    }
  }
  const xs = pos.map(p => p[0]), ys = pos.map(p => p[1]);
  const minx = Math.min(...xs), maxx = Math.max(...xs);
  const miny = Math.min(...ys), maxy = Math.max(...ys);
  const pad = 34;
  const sc = Math.min((size - 2*pad) / Math.max(maxx-minx, 1e-6),
                      (size - 2*pad) / Math.max(maxy-miny, 1e-6));
  for (const p of pos) { p[0] = pad + (p[0]-minx)*sc; p[1] = pad + (p[1]-miny)*sc; }

  const lv = livelli(ps);
  let s = svgApri(size, size, "Diagramma classico");
  s += `<path d="${pos.map((p,i) => `${i?"L":"M"} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(" ")}" `
     + `fill="none" stroke="var(--mcg-backbone,#7b8086)" stroke-width="1.8"/>`;
  for (const [a, b] of ps) {
    const c = COLORI[lv.get([a,b].join(",")) % COLORI.length];
    s += `<line x1="${pos[a][0].toFixed(2)}" y1="${pos[a][1].toFixed(2)}" `
       + `x2="${pos[b][0].toFixed(2)}" y2="${pos[b][1].toFixed(2)}" `
       + `stroke="${c}" stroke-width="1.5" opacity=".85"/>`;
  }
  if (n <= 260)
    for (const p of pos)
      s += `<circle cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="2.6" fill="var(--mcg-base,#3a3f45)"/>`;
  s += `<text x="${pos[0][0].toFixed(2)}" y="${(pos[0][1]+13).toFixed(2)}" font-size="11" `
     + `text-anchor="middle" fill="var(--mcg-label,#5a6067)" opacity=".7">5'</text>`;
  return s + "</svg>";
}

// --- 4) notazione a doppia linea (fatgraph) --------------------------------
export function doubleLineDiagram(pairs, n, seq = "", opt = {}) {
  const ps = norm(pairs), lv = livelli(ps);
  const W = opt.width || 900, gap = 4.6, margine = 26;
  const span = Math.max(W - 2 * margine, 10);
  const passo = span / Math.max(n - 1, 1);
  const maxSpan = ps.length ? Math.max(...ps.map(([a, b]) => b - a)) : 1;
  const alto = Math.max(70, maxSpan * passo * 0.42 + 34);
  const base = alto + 26, H = base + 40;
  const X = i => margine + i * passo;

  let s = svgApri(W, H, "Diagramma a doppia linea");
  for (const off of [-gap/2, gap/2])
    s += `<line x1="${X(0)}" y1="${base+off}" x2="${X(n-1)}" y2="${base+off}" `
       + `stroke="var(--mcg-backbone,#7b8086)" stroke-width="1.2" opacity=".85"/>`;
  for (const [a, b] of ps) {
    const c = COLORI[lv.get([a,b].join(",")) % COLORI.length];
    const xa = X(a), xb = X(b);
    const h = Math.min((xb - xa) / 2, (b - a) * passo * 0.42);
    for (const off of [-gap/2, gap/2]) {
      const ha = h + off * 1.6;
      s += `<path d="M ${(xa+off).toFixed(2)} ${base} Q ${((xa+xb)/2).toFixed(2)} `
         + `${(base - 2*ha).toFixed(2)} ${(xb-off).toFixed(2)} ${base}" fill="none" `
         + `stroke="${c}" stroke-width="1.15" opacity=".9"/>`;
    }
  }
  if (n <= 120)
    for (let i = 0; i < n; i++)
      s += `<circle cx="${X(i).toFixed(2)}" cy="${base}" r="1.7" fill="var(--mcg-base,#3a3f45)" opacity=".75"/>`;
  return s + "</svg>";
}

export const DIAGRAMMI = {
  arc: arcDiagram, disk: diskDiagram,
  classical: classicalDiagram, double_line: doubleLineDiagram,
};

export function render(tipo, pairs, n, seq = "", opt = {}) {
  const f = DIAGRAMMI[tipo];
  if (!f) throw new Error(`Diagramma sconosciuto: ${tipo}`);
  return f(pairs, n, seq, opt);
}
