"""Procura um trecho (ex: um salário "3.076,92") em um PDF e mostra a página compactada.

Uso: python -I scripts/achar_valor.py arquivo.pdf "3.076" [--chars 3000]
"""

import re
import sys

from pypdf import PdfReader


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    arq, alvo = sys.argv[1], sys.argv[2]
    limite = int(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[3] == "--chars" else 3000
    for i, p in enumerate(PdfReader(arq).pages, start=1):
        t = re.sub(r"\s+", " ", p.extract_text() or "")
        if alvo in t:
            pos = t.find(alvo)
            ini = max(0, pos - limite // 2)
            print(f"=== pág {i} ===\n{t[ini:ini + limite]}\n")


if __name__ == "__main__":
    main()
