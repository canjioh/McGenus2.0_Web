"""
Rigenera ``mcgenus.zip``, il motore Python che gira nel browser via Pyodide.

Serve solo se hai modificato il pacchetto Python. Il sito funziona senza
eseguire mai questo script: l'archivio e' gia' incluso.

Uso::

    python aggiorna_motore.py                    # cerca ../McGenus_Python
    python aggiorna_motore.py C:\\percorso\\pacchetto

Dopo averlo eseguito, ricorda di committare il nuovo ``mcgenus.zip``.
"""

from __future__ import annotations

import os
import sys
import zipfile

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.join(QUI, "mcgenus.zip")
PREDEFINITO = os.path.normpath(os.path.join(QUI, "..", "McGenus_Python"))

# batch.py usa multiprocessing, assente in Pyodide; non serve al folding singolo
ESCLUSI = {"batch.py"}


def main(argv) -> int:
    radice = argv[1] if len(argv) > 1 else PREDEFINITO
    pkg = os.path.join(radice, "mcgenus")
    par = os.path.join(radice, "params")

    if not os.path.isdir(pkg):
        print(f"Pacchetto Python non trovato in: {pkg}", file=sys.stderr)
        print(f"Indica il percorso: python aggiorna_motore.py <cartella>", file=sys.stderr)
        return 1

    n = 0
    with zipfile.ZipFile(USCITA, "w", zipfile.ZIP_DEFLATED) as z:
        for nome in sorted(os.listdir(pkg)):
            if nome.endswith(".py") and nome not in ESCLUSI:
                z.write(os.path.join(pkg, nome), f"mcgenus/{nome}")
                n += 1
        for nome in sorted(os.listdir(par)):
            if nome.endswith(".txt"):
                z.write(os.path.join(par, nome), f"params/{nome}")
                n += 1

    print(f"mcgenus.zip aggiornato: {n} file, {os.path.getsize(USCITA)/1024:.0f} KB")
    print("Ricorda di committarlo:  git add mcgenus.zip && git commit -m 'aggiorna motore'")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
