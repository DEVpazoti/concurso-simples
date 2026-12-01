"""Mostra só as páginas de um edital que importam para o extrator manual.

Uso: python -I scripts/paginas_chave.py arquivo.pdf [--max 6] [--chars 3500] [--paginas 3,4,10-12]

Sem --paginas, escolhe as páginas com mais valores em R$ e palavras de quadro de cargos/cronograma.
Imprime texto compactado (espaços colapsados) para gastar pouco contexto.
"""

import re
import sys

from pypdf import PdfReader

PALAVRAS = r"vencimento|remunera|sal[áa]rio|quadro|carga hor[áa]ria|vagas|cronograma|requisito|escolaridade|taxa"


def faixa(spec: str, total: int) -> list[int]:
    res = []
    for parte in spec.split(","):
        if "-" in parte:
            a, b = parte.split("-")
            res += list(range(int(a), int(b) + 1))
        else:
            res.append(int(parte))
    return [p for p in res if 1 <= p <= total]


# Alguns PDFs saem com acentos trocados (fonte em codificação Mac): "AdministraÁ„o" -> "Administração"
MOJIBAKE = {"Á": "ç", "„": "ã", "È": "é", "·": "á", "Ì": "í", "Û": "ó", "Í": "ê", "Ú": "ú", "‚": "â", "Ù": "ô",
            "«": "Ç", "√": "Ã", "”": "Ó", "⁄": "Ú", "¡": "Á", "Õ": "Í", "‘": "Õ", "‹": "Ô", "Œ": "õ", "õ": "õ"}


def consertar(t: str) -> str:
    if re.search(r"Á„|Á√|AÁ|È[a-z]", t):
        return "".join(MOJIBAKE.get(ch, ch) for ch in t)
    return t


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    arq = args[0]
    opc = {args[i]: args[i + 1] for i in range(1, len(args) - 1, 2)}
    leitor = PdfReader(arq)
    textos = [consertar(p.extract_text() or "") for p in leitor.pages]
    # marca d'água de agregadores
    textos = [re.sub(r"pcimarkpci \S+|www\.pciconcursos\.com\.br", "", t) for t in textos]
    total = len(textos)
    if "--mapa" in args:
        # uma linha por página: nº de "R$", menções a vaga, e o começo de títulos de anexo/quadro
        for i, t in enumerate(textos, start=1):
            rs = len(re.findall(r"R\$", t))
            vg = len(re.findall(r"vaga", t, re.I))
            tit = re.findall(r"(ANEXO [IVX]+[^\n]{0,40}|QUADRO[^\n]{0,40}|CRONOGRAMA[^\n]{0,20}|DAS PROVAS[^\n]{0,20})", t)
            if rs or vg > 2 or tit:
                print(f"p{i}: R$={rs} vagas={vg} {' | '.join(x.strip() for x in tit[:2])}")
        return
    if "--paginas" in opc:
        escolhidas = faixa(opc["--paginas"], total)
    else:
        nota = []
        for i, t in enumerate(textos, start=1):
            score = len(re.findall(r"R\$", t)) * 3 + len(re.findall(PALAVRAS, t, re.I))
            nota.append((score, i))
        escolhidas = sorted(i for _, i in sorted(nota, reverse=True)[: int(opc.get("--max", 6))])
    print(f"[{arq}: {total} páginas; mostrando {escolhidas}]")
    limite = int(opc.get("--chars", 3500))
    for i in escolhidas:
        t = re.sub(r"[ \t]+", " ", textos[i - 1])
        t = re.sub(r"\n\s*\n+", "\n", t).strip()
        if "--flat" in args:
            t = re.sub(r"\s+", " ", t)
            # encurta textos repetitivos comuns em quadros de cargos
            t = re.sub(r",? em cursos? ou escolas? devidamente reconhecid[oa]s? pelo Minist[ée]rio da Educa[çc][ãa]o( e Cultura)?", " (MEC)", t)
            t = re.sub(r"registro ativo (no|nos|em) (seu )?respectivos? (conselhos?|órgãos?) de classe", "registro no conselho", t, flags=re.I)
        print(f"\n=== pág {i} ===\n{t[:limite]}")


if __name__ == "__main__":
    main()
