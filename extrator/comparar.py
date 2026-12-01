"""Compara o que o extrator gerou com o gabarito conferido à mão.

Uso: python extrator/comparar.py
Mede só os campos que o usuário do site usa para decidir (datas, salário, vagas, taxa...).
"""

import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent / "dados"

CAMPOS_CONCURSO = ["municipio", "uf", "inscricao_inicio", "inscricao_fim", "data_prova", "validade_anos"]
CAMPOS_CARGO = ["escolaridade", "vagas_total", "vagas_pcd", "vagas_negros", "cadastro_reserva", "salario", "salario_tipo", "carga_horaria_semanal", "taxa_inscricao"]


def chave_cargo(cargo: dict) -> str:
    return f"{cargo['nome']} | {cargo.get('especialidade') or ''}".lower()


def normalizar(valor):
    if isinstance(valor, str):
        return valor.strip().lower()
    if isinstance(valor, (int, float)) and not isinstance(valor, bool):
        return round(float(valor), 2)
    return valor


def comparar(gabarito: dict, extraido: dict) -> tuple[int, int, list[str]]:
    acertos, total, erros = 0, 0, []

    def checar(rotulo, esperado, obtido):
        nonlocal acertos, total
        total += 1
        if normalizar(esperado) == normalizar(obtido):
            acertos += 1
        else:
            erros.append(f"{rotulo}: esperado={esperado!r} obtido={obtido!r}")

    for campo in CAMPOS_CONCURSO:
        checar(campo, gabarito.get(campo), extraido.get(campo))

    cargos_extraidos = {chave_cargo(c): c for c in extraido.get("cargos", [])}
    for cargo in gabarito["cargos"]:
        chave = chave_cargo(cargo)
        achado = cargos_extraidos.get(chave)
        if achado is None:
            total += len(CAMPOS_CARGO)
            erros.append(f"cargo não encontrado: {chave} (extraídos: {list(cargos_extraidos)})")
            continue
        for campo in CAMPOS_CARGO:
            checar(f"{chave}.{campo}", cargo.get(campo), achado.get(campo))

    # Concursos regionais: a soma das vagas por local precisa bater
    for cargo in gabarito["cargos"]:
        if cargo.get("vagas_por_local"):
            achado = cargos_extraidos.get(chave_cargo(cargo), {})
            soma = lambda locais: sum(l["vagas"] or 0 for l in locais)
            checar(f"{chave_cargo(cargo)}.soma_vagas_por_local", soma(cargo["vagas_por_local"]), soma(achado.get("vagas_por_local", [])))

    return acertos, total, erros


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    soma_acertos = soma_total = 0
    for arquivo_gabarito in sorted((RAIZ / "gabarito").glob("*.json")):
        arquivo_extraido = RAIZ / "extraidos" / arquivo_gabarito.name
        if not arquivo_extraido.exists():
            print(f"{arquivo_gabarito.stem}: ainda não extraído")
            continue
        gabarito = json.loads(arquivo_gabarito.read_text(encoding="utf-8"))
        extraido = json.loads(arquivo_extraido.read_text(encoding="utf-8"))
        acertos, total, erros = comparar(gabarito, extraido)
        soma_acertos += acertos
        soma_total += total
        print(f"{arquivo_gabarito.stem}: {acertos}/{total} campos corretos")
        for erro in erros:
            print(f"   x {erro}")
    if soma_total:
        print(f"\nPRECISÃO GERAL: {soma_acertos / soma_total:.0%}")


if __name__ == "__main__":
    main()
