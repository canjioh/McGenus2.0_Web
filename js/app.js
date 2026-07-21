/* Logica dell'interfaccia statica di McGenus. */

import { genusOfArcs, genusTrace, fingerprintMatrix, twoPointGenus } from "./genus.js?v=5e2922f1";
import * as fmt from "./formats.js?v=00380e18";
import * as dia from "./diagrams.js?v=dd54fed5";
import * as fold from "./fold.js?v=ba91eb78";
import { init as initLingua, t, linguaCorrente } from "./i18n.js?v=5afdcf6a";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtSec = s => s < 60 ? s.toFixed(1).replace(".", ",") + " s"
                           : Math.floor(s / 60) + " min " + Math.round(s % 60) + " s";

const MAX_FOLD = 250;

/** Analisi richieste dalle caselle di selezione. */
const scelte = () => ({
  trace: $("#anTrace").checked,
  fingerprint: $("#anFp").checked,
  diagrammi: $("#anDig").checked,
});   // oltre, la predizione nel browser non e' ragionevole

const ES_SEQ = "GAGCCCUGGGAGGCUCGCUGUUCCCAGACAGC";
const ES_STRUCT = "GAGCCCUGGGAGGCUCGCUGUUCCCAGACAGC\n((((([[[[[.)))))(((((.]]]]])))))";



let DATI = null;      // {sequenza, strutture:[{pairs,dot_bracket,genus,energy}], ...}
let SEL = 0, KIND = "arc", FP = null, FP_IMG = null;
let t0 = 0, timerInt = null;

// ---------------------------------------------------------------- messaggi
function mostra(tipo, html) {
  const m = $("#msg");
  m.className = "msg " + tipo;
  m.innerHTML = html;
  m.classList.remove("hidden");
}

// Il messaggio va ricostruito al cambio di lingua, non solo tradotto una volta:
// se ne memorizzano chiave e variabili invece del testo gia' reso.
let ULTIMO_MSG = null;
function mostraT(tipo, chiave, vars) {
  ULTIMO_MSG = { tipo, chiave, vars };
  mostra(tipo, t(chiave, vars));
}
function nascondiMsg() {
  ULTIMO_MSG = null;
  $("#msg").classList.add("hidden");
}

// ---------------------------------------------------------------- import
$("#fileBtn").onclick = () => $("#fileIn").click();
$("#fileIn").onchange = e => { const f = e.target.files[0]; if (f) leggiFile(f); };
$("#exSeq").onclick = () => { $("#seq").value = ES_SEQ; onInput(); };
$("#exStruct").onclick = () => { $("#seq").value = ES_STRUCT; onInput(); };

const drop = $("#drop");
["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => {
  e.preventDefault(); drop.classList.add("over");
}));
["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => {
  e.preventDefault();
  if (ev === "dragleave" && drop.contains(e.relatedTarget)) return;
  drop.classList.remove("over");
}));
drop.addEventListener("drop", e => {
  const f = e.dataTransfer.files[0]; if (f) leggiFile(f);
});

function leggiFile(file) {
  const r = new FileReader();
  r.onload = () => { $("#seq").value = r.result; onInput(file.name); };
  r.readAsText(file);
}

let IMPORTATO = null;   // record con pairs, se il testo contiene una struttura

function onInput(nomeFile = "") {
  nascondiMsg();
  IMPORTATO = null;
  const testo = $("#seq").value;
  $("#loaded").classList.add("hidden");
  $("#anBox").classList.add("hidden");
  $("#runStruct").classList.add("hidden");
  $("#foldBox").classList.add("hidden");
  if (!testo.trim()) return;

  let ric;
  try {
    ric = fmt.riconosci(testo, nomeFile);
  } catch (e) { mostra("err", esc(e.message)); return; }

  if (!ric.record.length) { mostraT("err", "msg.noSeq"); return; }
  const rec = ric.record[0];

  if (ric.record.length > 1)
    mostraT("info", "msg.multi", { n: ric.record.length, nome: esc(rec.nome) });

  const conStruttura = rec.pairs && rec.pairs.length;
  IMPORTATO = conStruttura ? rec : null;

  $("#loaded").innerHTML =
    `<b>${esc(rec.nome || "sequenza")}</b> — ${rec.sequenza.length} nt `
    + `<span style="color:var(--muted)">(${ric.tipo})</span>`
    + `<div class="sub">` + (conStruttura
        ? t("msg.conStruct", { n: rec.pairs.length })
        : t("msg.soloSeq")) + `</div>`;
  $("#loaded").classList.remove("hidden");
  $("#anBox").classList.remove("hidden");

  if (conStruttura) $("#runStruct").classList.remove("hidden");
  else {
    $("#foldBox").classList.remove("hidden");
    const n = rec.sequenza.length;
    const troppo = n > MAX_FOLD;
    $("#runFold").disabled = troppo;
    $("#foldNota").innerHTML = troppo
      ? t("msg.troppoLunga", { n, max: MAX_FOLD })
      : t("msg.stima", { n, t: t(n < 60 ? "msg.stima.veloce"
                                : n < 120 ? "msg.stima.medio" : "msg.stima.lento") });
  }
}
$("#seq").addEventListener("input", () => onInput());

// ---------------------------------------------------- analisi di struttura
$("#runStruct").onclick = () => {
  if (!IMPORTATO) return;
  const seq = IMPORTATO.sequenza;
  const pairs = IMPORTATO.pairs.map(([a, b]) => (a <= b ? [a, b] : [b, a]));
  DATI = {
    sequenza: seq,
    strutture: [{
      rank: 0, pairs, genus: genusOfArcs(pairs, seq.length),
      energy: null, dot_bracket: fmt.pairsToDotBracket(pairs, seq.length),
    }],
    daStruttura: true,
  };
  SEL = 0;
  render();
  mostraT("info", "msg.daStruttura");
};

// ------------------------------------------------------------- predizione
function avviaCrono(testo) {
  t0 = performance.now();
  $("#prog").classList.remove("hidden");
  $("#abort").classList.remove("hidden");
  $("#progFill").style.width = "0%";
  $("#progPhase").textContent = testo;
  timerInt = setInterval(() => {
    $("#progTime").textContent = fmtSec((performance.now() - t0) / 1000);
  }, 100);
}
function fermaCrono() {
  clearInterval(timerInt); timerInt = null;
  $("#prog").classList.add("hidden");
  $("#abort").classList.add("hidden");
}

$("#abort").onclick = () => {
  if (fold.interrompi()) {
    fermaCrono();
    $("#runFold").disabled = false;
    $("#runFold").textContent = t("app.btn.runFold");
    mostraT("info", "msg.interrotta", { t: fmtSec((performance.now() - t0) / 1000) });
  }
};

$("#runFold").onclick = async () => {
  const { sequenza, problemi } = fmt.validaSequenza($("#seq").value);
  if (!sequenza) { mostra("err", problemi.join(" ")); return; }
  if (sequenza.length > MAX_FOLD) return;

  const b = $("#runFold");
  b.disabled = true;
  b.innerHTML = '<span class="spin"></span>' + t("prog.inCorso");
  nascondiMsg();
  avviaCrono(t("fase.avvio"));
  try {
    const res = await fold.fold(sequenza, {
      genpen: parseFloat($("#genpen").value),
      maxgenus: parseInt($("#maxgenus").value),
      nsub: parseInt($("#nsub").value),
      sph: parseInt($("#sph").value),
      move: "heatbath",
      fingerprint: scelte().fingerprint && sequenza.length <= 400,
    }, {
      stato: t => { $("#progPhase").textContent = t; },
      avanzamento: (f, fase) => {
        $("#progFill").style.width = (f * 100).toFixed(1) + "%";
        $("#progPhase").textContent = fase === "montecarlo"
          ? `${t("fase.montecarlo")} — ${Math.round(f * 100)}%`
          : t("fase." + fase);
      },
    });
    DATI = {
      sequenza: res.sequence,
      strutture: res.structures.map(s => ({ ...s, pairs: s.pairs })),
      trace_ensemble: res.trace_ensemble,
      timings: res.timings,
      n_helices: res.n_helices,
      daStruttura: false,
    };
    SEL = 0;
    render();
    if (problemi.length)
      mostra("info", t("msg.avvisi") + "<br>" + problemi.map(esc).join("<br>"));
  } catch (e) {
    if (!/interrotta/i.test(e.message)) mostra("err", esc(e.message));
  } finally {
    fermaCrono();
    b.disabled = false;
    b.textContent = t("app.btn.runFold");
  }
};

// ------------------------------------------------------------------ render
function render() {
  const d = DATI, st = d.strutture[SEL], n = d.sequenza.length;
  $("#results").classList.remove("hidden");

  $("#stats").innerHTML = `
    <div class="stat"><div class="k">${t("app.st.genus")}</div><div class="v big">${st.genus}</div></div>
    <div class="stat"><div class="k">${t("app.st.len")}</div><div class="v">${n}</div></div>
    <div class="stat"><div class="k">${t("app.st.F")}</div><div class="v">${st.energy == null ? "—" : st.energy.toFixed(2)}</div></div>
    <div class="stat"><div class="k">${t("app.st.pairs")}</div><div class="v">${st.pairs.length}</div></div>`
    + (d.n_helices ? `<div class="stat"><div class="k">${t("app.st.hel")}</div><div class="v">${d.n_helices}</div></div>` : "");

  $("#dbn").textContent = d.sequenza + "\n" + st.dot_bracket;

  const piuDi1 = d.strutture.length > 1;
  $("#rankCard").classList.toggle("hidden", !piuDi1);
  if (piuDi1) {
    $("#rankBody").innerHTML = d.strutture.map((s, i) => `
      <tr data-i="${i}" aria-selected="${i === SEL}">
        <td>${s.rank}</td><td>${s.energy == null ? "—" : s.energy.toFixed(3)}</td>
        <td>${s.genus}</td><td>${s.pairs.length}</td></tr>`).join("");
    document.querySelectorAll("#rankBody tr").forEach(tr => {
      tr.onclick = () => { SEL = +tr.dataset.i; render(); };
    });
  }

  const sc = scelte();
  const scheda = sel => document.querySelector(sel).closest(".card");
  scheda("#traceBox").classList.toggle("hidden", !sc.trace);
  scheda("#digBox").classList.toggle("hidden", !sc.diagrammi);
  scheda("#fpWrap").classList.toggle("hidden", !sc.fingerprint);

  if (sc.diagrammi) disegnaDiagramma();
  if (sc.trace) disegnaTrace();
  disegnaFingerprint();          // gestisce da se' il caso non richiesta
  preparaDuePunti();             // funziona anche senza fingerprint
  collegaDownload();
}

// --- diagrammi
function disegnaDiagramma() {
  const d = DATI, st = d.strutture[SEL];
  $("#digBox").innerHTML = dia.render(KIND, st.pairs, d.sequenza.length, d.sequenza);
  $("#digCap").textContent = t("dia." + KIND);
}
document.querySelectorAll("#digTabs .tab").forEach(t => {
  t.onclick = () => {
    document.querySelectorAll("#digTabs .tab").forEach(x => x.setAttribute("aria-selected", "false"));
    t.setAttribute("aria-selected", "true");
    KIND = t.dataset.k;
    if (DATI) disegnaDiagramma();
  };
});

// --- genus trace
function disegnaTrace() {
  const d = DATI, n = d.sequenza.length;
  const tr = genusTrace(d.strutture[SEL].pairs, n);
  const ens = d.trace_ensemble || {};
  const W = 900, H = 250, ml = 44, mr = 16, mt = 16, mb = 34;
  const iw = W - ml - mr, ih = H - mt - mb;
  const gmax = Math.max(1, ...tr, ...(ens.max || [1]));
  const X = i => ml + (n <= 1 ? 0 : i * iw / (n - 1));
  const Y = g => mt + ih - (g / gmax) * ih;

  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">`;
  for (let g = 0; g <= gmax; g++) {
    const y = Y(g);
    s += `<line x1="${ml}" y1="${y}" x2="${W-mr}" y2="${y}" stroke="var(--line)" stroke-width="1"/>`
       + `<text x="${ml-8}" y="${y+4}" font-size="11" text-anchor="end" fill="var(--muted)" font-family="var(--mono)">${g}</text>`;
  }
  if (ens.max && ens.min) {
    let up = "", dn = "";
    for (let i = 0; i < n; i++) up += `${i?"L":"M"} ${X(i).toFixed(1)} ${Y(ens.max[i]).toFixed(1)} `;
    for (let i = n-1; i >= 0; i--) dn += `L ${X(i).toFixed(1)} ${Y(ens.min[i]).toFixed(1)} `;
    s += `<path d="${up}${dn}Z" fill="var(--accent)" opacity=".15"/>`;
  }
  if (ens.mode) {
    let p = "";
    for (let i = 0; i < n; i++) {
      const x = X(i), y = Y(ens.mode[i]);
      p += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)} `
                   : `L ${x.toFixed(1)} ${Y(ens.mode[i-1]).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    s += `<path d="${p}" fill="none" stroke="var(--accent2)" stroke-width="1.3" opacity=".75"/>`;
  }
  if (ens.mean) {
    let p = "";
    for (let i = 0; i < n; i++) p += `${i?"L":"M"} ${X(i).toFixed(1)} ${Y(ens.mean[i]).toFixed(1)} `;
    s += `<path d="${p}" fill="none" stroke="var(--accent)" stroke-width="1.2" opacity=".55" stroke-dasharray="4 3"/>`;
  }
  let p = "";
  for (let i = 0; i < n; i++) {
    const x = X(i), y = Y(tr[i]);
    p += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)} `
                 : `L ${x.toFixed(1)} ${Y(tr[i-1]).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  s += `<path d="${p}" fill="none" stroke="var(--accent)" stroke-width="2"/>`;
  const passo = (() => { for (const q of [1,2,5,10,20,25,50,100,200,500]) if (n/q <= 14) return q; return 1000; })();
  for (let i = 0; i < n; i += passo)
    s += `<text x="${X(i)}" y="${H-10}" font-size="11" text-anchor="middle" fill="var(--muted)" font-family="var(--mono)">${i+1}</text>`;
  $("#traceBox").innerHTML = s + "</svg>";
  $("#traceCap").innerHTML = t(ens.mean ? "cap.traceEns" : "cap.trace");
}

// --- fingerprint
function disegnaFingerprint() {
  const d = DATI, n = d.sequenza.length;
  if (!scelte().fingerprint) { FP = null; FP_IMG = null; return; }
  FP = fingerprintMatrix(d.strutture[SEL].pairs, n);
  const cv = $("#fpCanvas"), cap = $("#fpCap");
  let gmax = 0;
  for (const row of FP) for (const v of row) if (v > gmax) gmax = v;
  const cell = Math.max(1, Math.floor(760 / n));
  cv.width = n * cell; cv.height = n * cell;
  // il max-width in linea batte la regola CSS "max-width:100%": va quindi
  // limitato esso stesso al contenitore, altrimenti su finestre strette il
  // canvas sfonda e trascina con se' tutti i riquadri
  cv.style.width = "100%";
  cv.style.maxWidth = `min(100%, ${n * cell}px)`;
  cv.style.height = "auto";
  const ctx = cv.getContext("2d");
  const scuro = matchMedia("(prefers-color-scheme: dark)").matches;
  ctx.fillStyle = scuro ? "#14171a" : "#f7f7f4";
  ctx.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
    ctx.fillStyle = colore(FP[i][j], gmax, scuro);
    ctx.fillRect(j * cell, i * cell, cell, cell);
  }
  FP_IMG = ctx.getImageData(0, 0, cv.width, cv.height);
  cap.textContent = t("cap.fp", { g: gmax });

  cv.onmousemove = e => {
    const r = cv.getBoundingClientRect(), sc = cv.width / r.width;
    const j = Math.floor((e.clientX - r.left) * sc / cell);
    const i = Math.floor((e.clientY - r.top) * sc / cell);
    const tip = $("#fpTip");
    if (!(i >= 0 && j >= 0 && i < n && j < n && j >= i)) {
      tip.style.display = "none";
      return;
    }
    // Il testo va scritto prima di misurare il riquadro.
    tip.textContent = `g(${i+1}, ${j+1}) = ${FP[i][j]}`;
    tip.style.display = "block";
    // Il riquadro si ribalta a sinistra del cursore quando uscirebbe dal
    // contenitore: essendo questo a overflow nascosto, altrimenti il valore
    // resta tagliato proprio sulle colonne di destra, le piu' interessanti.
    // Le coordinate sono relative al contenitore posizionato (#fpWrap), non
    // al canvas, che e' rientrato per via del padding.
    const box = tip.offsetParent || cv.parentElement;
    const br = box.getBoundingClientRect();
    const m = 8;
    const px = e.clientX - br.left - box.clientLeft;
    const py = e.clientY - br.top - box.clientTop;
    let x = px + 14;
    if (x + tip.offsetWidth > box.clientWidth - m) x = px - tip.offsetWidth - 14;
    let y = py + 10;
    if (y + tip.offsetHeight > box.clientHeight - m) y = py - tip.offsetHeight - 10;
    tip.style.left = Math.max(m, x) + "px";
    tip.style.top  = Math.max(m, y) + "px";
  };
  cv.onmouseleave = () => $("#fpTip").style.display = "none";
}
function colore(v, gmax, scuro) {
  if (!gmax || v === 0) return scuro ? "#20262c" : "#ecece6";
  const t = v / gmax, c0 = [47,111,178], c1 = [200,88,42];
  const c = c0.map((a, k) => Math.round(a + (c1[k] - a) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// --- genus a due punti
function preparaDuePunti() {
  const n = DATI.sequenza.length;
  const si = $("#tpi"), sj = $("#tpj");
  [si, sj].forEach(s => { s.min = 1; s.max = n; });
  si.value = 1; sj.value = n;
  si.oninput = () => { if (+si.value > +sj.value) sj.value = si.value; aggiornaDuePunti(); };
  sj.oninput = () => { if (+sj.value < +si.value) si.value = sj.value; aggiornaDuePunti(); };
  $("#tpAll").onclick = () => { si.value = 1; sj.value = n; aggiornaDuePunti(); };
  aggiornaDuePunti();
}
function aggiornaDuePunti() {
  const d = DATI, n = d.sequenza.length, st = d.strutture[SEL];
  const i = +$("#tpi").value, j = +$("#tpj").value;
  $("#tpI").textContent = i; $("#tpJ").textContent = j;
  $("#tpLen").textContent = j - i + 1;
  const dentro = st.pairs.filter(([a, b]) => a >= i-1 && b <= j-1);
  $("#tpNp").textContent = dentro.length;
  // se la fingerprint c'e' si legge da li', altrimenti si calcola al volo
  $("#tpG").textContent = FP ? FP[i-1][j-1] : twoPointGenus(st.pairs, n, i-1, j-1);
  disegnaStriscia(i, j, n, dentro);
  segnaFingerprint(i-1, j-1);
}
function disegnaStriscia(i, j, n, dentro) {
  const W = 900, H = 54, m = 8, iw = W - 2*m;
  const X = k => m + (n <= 1 ? 0 : (k-1) * iw / (n-1));
  const base = H - 14;
  const st = DATI.strutture[SEL];
  const inSet = new Set(dentro.map(p => p.join(",")));
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:auto;display:block">`;
  s += `<rect x="${X(i)}" y="4" width="${Math.max(X(j)-X(i),1.5)}" height="${H-18}" fill="var(--accent)" opacity=".16"/>`;
  s += `<line x1="${m}" y1="${base}" x2="${W-m}" y2="${base}" stroke="var(--mcg-backbone)" stroke-width="1.6"/>`;
  for (const [a, b] of st.pairs) {
    const xa = X(a+1), xb = X(b+1);
    const dd = inSet.has([a,b].join(","));
    const h = Math.min((xb-xa)/2, H-24);
    s += `<path d="M ${xa} ${base} Q ${(xa+xb)/2} ${base-2*h} ${xb} ${base}" fill="none" `
       + `stroke="var(--accent)" stroke-width="${dd?1.6:1}" opacity="${dd?0.95:0.16}"/>`;
  }
  for (const [k, lab] of [[i,"i"],[j,"j"]])
    s += `<line x1="${X(k)}" y1="2" x2="${X(k)}" y2="${base+4}" stroke="var(--accent2)" stroke-width="1.6"/>`
       + `<text x="${X(k)}" y="${H-2}" font-size="10" text-anchor="middle" fill="var(--accent2)" font-family="var(--mono)">${lab}</text>`;
  $("#tpStrip").innerHTML = s + "</svg>";
}
function segnaFingerprint(i0, j0) {
  const cv = $("#fpCanvas");
  if (!cv || !FP_IMG || !FP) return;
  const ctx = cv.getContext("2d");
  ctx.putImageData(FP_IMG, 0, 0);
  const cell = cv.width / FP.length;
  ctx.strokeStyle = "#c8582a";
  ctx.lineWidth = Math.max(1, cell * 0.35);
  ctx.strokeRect(j0 * cell, i0 * cell, Math.max(cell, 2), Math.max(cell, 2));
}

// --- esportazione
function scarica(nome, testo, tipo) {
  const b = new Blob([testo], { type: tipo || "text/plain" });
  const u = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = u; a.download = nome; a.click(); URL.revokeObjectURL(u);
}
function collegaDownload() {
  const d = DATI, st = d.strutture[SEL];
  $("#dlDbn").onclick = () => scarica("struttura.dbn",
    `>${d.sequenza.length} nt, genus ${st.genus}`
    + (st.energy == null ? "" : `, F ${st.energy.toFixed(3)}`)
    + `\n${d.sequenza}\n${st.dot_bracket}\n`);
  $("#dlBpseq").onclick = () => scarica("struttura.bpseq", fmt.toBpseq(d.sequenza, st.pairs));
  $("#dlCt").onclick = () => scarica("struttura.ct", fmt.toCt(d.sequenza, st.pairs, st.energy));
  $("#dlTrace").onclick = () => {
    const tr = genusTrace(st.pairs, d.sequenza.length);
    scarica("genus_trace.csv", "residue,genus\n" + tr.map((g, i) => `${i+1},${g}`).join("\n"), "text/csv");
  };
  $("#dlFp").onclick = () => {
    if (!FP) return;
    scarica("fingerprint.csv", FP.map(r => Array.from(r).join(",")).join("\n"), "text/csv");
  };
  $("#dlSvg").onclick = () => scarica(`diagramma_${KIND}.svg`, $("#digBox").innerHTML, "image/svg+xml");
}


// --- lingua -------------------------------------------------------------
// al cambio lingua i testi statici li aggiorna i18n; qui si rigenerano quelli
// prodotti da JavaScript (statistiche, didascalie, note), se ci sono risultati
["anTrace","anFp","anDig"].forEach(id =>
  $("#" + id).addEventListener("change", () => { if (DATI) render(); }));

document.addEventListener("linguacambiata", () => {
  // onInput() chiama nascondiMsg(), che azzera ULTIMO_MSG: va salvato prima,
  // altrimenti il messaggio sparisce invece di ritradursi
  const salvato = ULTIMO_MSG;
  if (DATI) render();
  if ($("#seq").value.trim()) onInput();
  if (salvato) mostraT(salvato.tipo, salvato.chiave, salvato.vars);
});
initLingua();
