"""
Genera ``favicon.svg`` dal diagramma a disco della copertina.

Stessa struttura, stessa geometria: e' la figura della pagina iniziale
riscalata, con il tratto assottigliato perche' a dimensioni da icona un tratto
spesso impasta le corde.

Uso::

    python genera_favicon.py
"""

from __future__ import annotations

import math
import os

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.join(QUI, "favicon.svg")

# la stessa struttura genus 1 mostrata in copertina
DBN = "((((([[[[[.)))))(((((.]]]]])))))"

LATO = 32.0          # viewBox
MARGINE = 1.6
TRATTO = 1.05        # sottile, ma non sotto il pixel alle taglie usuali
BLU = "#0072B2"      # livello pari
ARANCIO = "#D55E00"  # livello dispari: incrocia il livello precedente
PARENTESI = [("(", ")"), ("[", "]"), ("{", "}"), ("!", "?"), ("+", "-")]


def coppie(dbn: str):
    pile = {k: [] for k in range(len(PARENTESI))}
    out = []
    for i, ch in enumerate(dbn):
        for k, (ap, ch2) in enumerate(PARENTESI):
            if ch == ap:
                pile[k].append(i)
            elif ch == ch2 and pile[k]:
                out.append((pile[k].pop(), i))
    return sorted(out)


def incrocia(p, q) -> bool:
    return (p[0] < q[0] < p[1] < q[1]) or (q[0] < p[0] < q[1] < p[1])


def livelli(pairs):
    """Colorazione greedy del grafo degli incroci.

    Il criterio "incrocia qualcosa" non basta: in una struttura con due
    pseudonodi consecutivi tutte le corde incrociano qualcosa e finirebbero
    dello stesso colore. Assegnando invece un livello, le eliche che non si
    incrociano fra loro lo condividono, e l'alternanza rende visibile
    l'interlacciamento.
    """
    lv = {}
    for p in pairs:
        usati = {lv[q] for q in lv if incrocia(p, q)}
        k = 0
        while k in usati:
            k += 1
        lv[p] = k
    return lv


def main() -> int:
    pairs = coppie(DBN)
    n = len(DBN)
    c = LATO / 2
    R = LATO / 2 - MARGINE

    def pt(i):
        a = -math.pi / 2 + 2 * math.pi * i / n
        return c + R * math.cos(a), c + R * math.sin(a)

    lv = livelli(pairs)
    corde = []
    for p in pairs:
        pari = lv[p] % 2 == 0
        xa, ya = pt(p[0])
        xb, yb = pt(p[1])
        # stessa curvatura della copertina: le corde lunghe passano vicino al centro
        d = abs(p[1] - p[0]) / n
        d = min(d, 1 - d)
        pull = max(1 - 1.6 * d, -0.1)
        qx = c + ((xa + xb) / 2 - c) * pull
        qy = c + ((ya + yb) / 2 - c) * pull
        corde.append(
            f'  <path d="M{xa:.2f} {ya:.2f}Q{qx:.2f} {qy:.2f} {xb:.2f} {yb:.2f}" '
            f'stroke="{BLU if pari else ARANCIO}" stroke-width="{TRATTO}" '
            f'opacity="{0.78 if pari else 0.95}"/>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {LATO:.0f} {LATO:.0f}">
  <!-- Diagramma a disco della copertina, riscalato a icona: stessa struttura
       ({n} nt, genus 1) e stessa geometria, con il tratto assottigliato.
       Generato da genera_favicon.py: non modificare a mano. -->
  <style>
    .anello {{ stroke: #6b707680 }}
    @media (prefers-color-scheme: dark) {{ .anello {{ stroke: #9aa3ac80 }} }}
    path {{ fill: none; stroke-linecap: round }}
  </style>
  <circle class="anello" cx="{c:.0f}" cy="{c:.0f}" r="{R:.2f}"
          fill="none" stroke-width="{TRATTO * 0.8:.2f}"/>
{chr(10).join(corde)}
</svg>
'''
    with open(USCITA, "w", encoding="utf-8") as fh:
        fh.write(svg)

    conteggio = {}
    for k in lv.values():
        conteggio[k] = conteggio.get(k, 0) + 1
    print(f"favicon.svg: {len(pairs)} corde, livelli {dict(sorted(conteggio.items()))}, "
          f"tratto {TRATTO}, {os.path.getsize(USCITA)} byte")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
