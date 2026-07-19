"""
Marca i moduli JavaScript con la loro impronta, per invalidare la cache.

Senza questo, aggiornando il sito il browser puo' servire una pagina HTML nuova
insieme a un modulo JavaScript vecchio: le chiavi di traduzione introdotte dopo
non esistono nel dizionario in cache e compaiono a schermo come testo grezzo
(``hero.h1``, ``th.1.h``…). E' successo davvero, ed e' difficile da diagnosticare
perche' sul computer di chi sviluppa la cache e' gia' aggiornata.

Riscrive ``?v=<impronta>`` su:
  * gli <script type="module" src="./js/...">  nelle pagine HTML
  * gli import relativi dentro i file .js

Uso::

    python versiona.py

Da eseguire prima di ogni commit che tocchi i file .js.
"""

from __future__ import annotations

import hashlib
import os
import re

QUI = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(QUI, "js")


def impronta(percorso: str) -> str:
    with open(percorso, "rb") as fh:
        return hashlib.md5(fh.read()).hexdigest()[:8]


def main() -> int:
    # le impronte vanno calcolate sul contenuto senza i marcatori di versione,
    # altrimenti cambierebbero a ogni esecuzione anche senza modifiche reali
    versioni = {}
    for nome in sorted(os.listdir(JS)):
        if nome.endswith(".js"):
            testo = open(os.path.join(JS, nome), encoding="utf-8").read()
            pulito = re.sub(r'\?v=[0-9a-f]{8}', '', testo)
            versioni[nome] = hashlib.md5(pulito.encode("utf-8")).hexdigest()[:8]

    modificati = []

    # import relativi dentro i moduli
    for nome in versioni:
        p = os.path.join(JS, nome)
        s = originale = open(p, encoding="utf-8").read()
        for altro, v in versioni.items():
            base = altro[:-3]
            s = re.sub(rf'(from\s+["\']\./{re.escape(base)}\.js)(\?v=[0-9a-f]{{8}})?(["\'])',
                       rf'\1?v={v}\3', s)
        if s != originale:
            open(p, "w", encoding="utf-8").write(s)
            modificati.append(f"js/{nome}")

    # tag <script> nelle pagine
    for nome in sorted(os.listdir(QUI)):
        if not nome.endswith(".html"):
            continue
        p = os.path.join(QUI, nome)
        s = originale = open(p, encoding="utf-8").read()
        for altro, v in versioni.items():
            base = altro[:-3]
            s = re.sub(rf'(src="\./js/{re.escape(base)}\.js)(\?v=[0-9a-f]{{8}})?(")',
                       rf'\1?v={v}\3', s)
            s = re.sub(rf'(from\s+"\./js/{re.escape(base)}\.js)(\?v=[0-9a-f]{{8}})?(")',
                       rf'\1?v={v}\3', s)
        if s != originale:
            open(p, "w", encoding="utf-8").write(s)
            modificati.append(nome)

    print("impronte:")
    for nome, v in versioni.items():
        print(f"  js/{nome:<18} {v}")
    print(f"\naggiornati {len(modificati)} file:" if modificati else "\nnessun file da aggiornare")
    for m in modificati:
        print("  " + m)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
