"""Junta o que vai para o site em dados/publicados/.

Uso: python -I scripts/publicar.py

- dados/gabarito/   concursos conferidos à mão no edital (prioridade)
- dados/rascunhos/  concursos montados de resumos de notícia (marcados como não conferidos)

Depois rode `npm run dados` na pasta site/.
"""

import json
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "extrator"))
from schema import Concurso  # noqa: E402


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    destino = RAIZ / "dados" / "publicados"
    if destino.exists():
        shutil.rmtree(destino)
    destino.mkdir(parents=True)
    contagem = {"gabarito": 0, "conferidos": 0, "rascunhos": 0}
    for origem in ["gabarito", "conferidos", "rascunhos"]:
        pasta = RAIZ / "dados" / origem
        if not pasta.exists():
            continue
        for arq in sorted(pasta.glob("*.json")):
            if (destino / arq.name).exists():
                continue  # já veio de uma fonte melhor (edital conferido)
            dados = json.loads(arq.read_text(encoding="utf-8"))
            Concurso(**dados)  # nada vai para o site sem passar no formato
            shutil.copy(arq, destino / arq.name)
            contagem[origem] += 1
    total = sum(contagem.values())
    print(f"{total} concursos em {destino} ({contagem['gabarito'] + contagem['conferidos']} conferidos no edital, {contagem['rascunhos']} de resumos)")


if __name__ == "__main__":
    main()
