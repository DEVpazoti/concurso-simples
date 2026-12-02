"""Aplica a extração manual de um edital (arquivo .tsv) por cima do rascunho do concurso.

Uso: python -I scripts/aplicar_conferencia.py            (aplica todos os dados/conferencia/*.tsv)

Formato de dados/conferencia/<slug-do-rascunho>.tsv:
    # chave=valor            (cabeçalho; tudo opcional)
    #   edital_url, inscricao_url, numero_edital, banca, site_inscricao,
    #   inscricao_inicio, inscricao_fim, data_prova, isencao_prazo, local_prova,
    #   etapas (separadas por ;), validade_anos, resumo, alerta (pode repetir)
    nome|especialidade|esc|vagas|pcd|negros|cr|salario|tipo|carga|taxa|requisitos|obs|beneficios
      esc: f, m, t, s     vagas/pcd/negros: número ou vazio     cr: s/n
      tipo: m (mensal), h (hora), ha (hora-aula), vazio = mensal se houver salário
      requisitos e benefícios separados por ;     obs = salario_observacao
    Linhas "@prova|cargos(;)|questoes|horas|nota_minima|disciplina:questoes;disciplina:questoes"

Concurso novo (sem rascunho): ponha no cabeçalho orgao, esfera, uf e municipio.

Saída: dados/conferidos/<slug>.json (Concurso validado) e o link do edital em dados/fontes.json.
"""

import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "extrator"))
sys.path.insert(0, str(RAIZ / "scripts"))
from schema import Concurso  # noqa: E402
from montar_de_resumos import area_de, resumo_simples  # noqa: E402

ESC = {"f": "fundamental", "m": "medio", "t": "tecnico", "s": "superior"}
TIPO = {"m": "mensal", "h": "hora", "ha": "hora_aula", "": "mensal"}


def num(v: str):
    v = v.strip()
    if not v:
        return None
    return float(v.replace(".", "").replace(",", ".")) if "," in v else float(v)


def inteiro(v: str):
    v = v.strip()
    return int(v) if v else None


def lista(v: str) -> list[str]:
    return [x.strip() for x in v.split(";") if x.strip()]


def novo_concurso(slug: str, meta: dict[str, list[str]]) -> dict:
    """Concurso achado direto pelo edital (sem rascunho de notícia): o cabeçalho do .tsv
    precisa trazer orgao, esfera (municipal/estadual/federal), uf e, se houver, municipio."""
    faltam = [k for k in ("orgao", "esfera", "uf") if k not in meta]
    if faltam:
        raise SystemExit(f"{slug}: sem rascunho e sem {', '.join(faltam)} no cabeçalho")
    return {
        "orgao": meta["orgao"][-1], "esfera": meta["esfera"][-1], "uf": meta["uf"][-1],
        "municipio": meta.get("municipio", [None])[-1] or None,
        "numero_edital": None, "banca": None, "site_inscricao": None, "inscricao_inicio": None,
        "inscricao_fim": None, "isencao_prazo": None, "data_prova": None, "local_prova": None,
        "etapas": [], "validade_anos": None, "salario_min": None, "salario_max": None,
        "taxa_min": None, "taxa_max": None, "cargos": [], "provas": [], "resumo": "",
        "campos_ausentes": [], "alertas": [],
    }


def aplicar(tsv: Path) -> Path:
    slug = tsv.stem
    rascunho = RAIZ / "dados" / "rascunhos" / f"{slug}.json"
    d = json.loads(rascunho.read_text(encoding="utf-8")) if rascunho.exists() else None
    meta: dict[str, list[str]] = {}
    cargos, provas = [], []
    for linha in tsv.read_text(encoding="utf-8").splitlines():
        if not linha.strip():
            continue
        if linha.startswith("#"):
            if "=" in linha:
                k, v = linha[1:].split("=", 1)
                meta.setdefault(k.strip(), []).append(v.strip())
            continue
        if linha.startswith("@prova|"):
            _, cs, q, h, nota, disc = (linha.split("|") + [""] * 6)[:6]
            disciplinas = []
            for item in lista(disc):
                nome, _, qq = item.partition(":")
                disciplinas.append({"nome": nome.strip(), "questoes": inteiro(qq), "peso": None, "topicos": []})
            provas.append({"cargos": lista(cs) or ["todos"], "total_questoes": inteiro(q), "duracao_horas": num(h),
                           "nota_minima": nota.strip() or None, "disciplinas": disciplinas})
            continue
        if d is None:
            d = novo_concurso(slug, meta)
        p = (linha.split("|") + [""] * 14)[:14]
        nome, esp, esc, vagas, pcd, neg, cr, sal, tipo, carga, taxa, req, obs, ben = p
        salario = num(sal)
        cargos.append({
            "nome": nome.strip(), "especialidade": esp.strip() or None, "escolaridade": ESC[esc.strip()],
            "area": area_de(f"{nome} {esp}"), "requisitos": lista(req),
            "vagas_total": inteiro(vagas), "vagas_pcd": inteiro(pcd), "vagas_negros": inteiro(neg),
            "cadastro_reserva": cr.strip().lower() == "s", "vagas_por_local": [],
            "salario": salario, "salario_tipo": TIPO[tipo.strip()] if salario is not None else "nao_informado",
            "salario_observacao": obs.strip() or None, "beneficios": lista(ben),
            "carga_horaria_semanal": inteiro(carga), "taxa_inscricao": num(taxa),
        })
    if cargos:
        if "manter_cargos" in meta:
            # O PDF cobre só parte do concurso: mantém os cargos do resumo que não aparecem nele
            nomes = {c["nome"].lower() for c in cargos}
            cargos += [c for c in d["cargos"] if c["nome"].lower() not in nomes]
        d["cargos"] = cargos
    if provas:
        d["provas"] = provas
    simples = ["edital_url", "inscricao_url", "numero_edital", "banca", "site_inscricao", "inscricao_inicio",
               "inscricao_fim", "data_prova", "isencao_prazo", "local_prova", "resumo"]
    for k in simples:
        if k in meta and k not in ("edital_url", "inscricao_url"):
            d[k] = meta[k][-1] or None
    if "etapas" in meta:
        d["etapas"] = lista(meta["etapas"][-1])
    if "validade_anos" in meta:
        d["validade_anos"] = num(meta["validade_anos"][-1])
    # faixas recalculadas a partir dos cargos
    mensais = [c["salario"] for c in d["cargos"] if c["salario_tipo"] == "mensal" and c["salario"] is not None]
    if mensais:
        d["salario_min"], d["salario_max"] = min(mensais), max(mensais)
    taxas = [c["taxa_inscricao"] for c in d["cargos"] if c["taxa_inscricao"] is not None]
    if taxas:
        d["taxa_min"], d["taxa_max"] = min(taxas), max(taxas)
    d["alertas"] = [a for a in d["alertas"] if "não conferidos" not in a and "deduzida" not in a and "não identificada" not in a]
    d["alertas"] += meta.get("alerta", [])
    d["alertas"].append("Conferido no edital pelo extrator manual (Claude Code).")
    if "resumo" not in meta:
        d["resumo"] = resumo_simples(d)
    Concurso(**d)
    saida = RAIZ / "dados" / "conferidos"
    saida.mkdir(exist_ok=True)
    destino = saida / f"{slug}.json"
    destino.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")

    fontes_arq = RAIZ / "dados" / "fontes.json"
    fontes = json.loads(fontes_arq.read_text(encoding="utf-8"))
    f = fontes.get(slug, {"inscricao_url": None, "edital_url": None, "aviso": None})
    if "edital_url" in meta:
        f["edital_url"] = meta["edital_url"][-1]
    if "inscricao_url" in meta:
        f["inscricao_url"] = meta["inscricao_url"][-1]
    fontes[slug] = f
    fontes_arq.write_text(json.dumps(fontes, ensure_ascii=False, indent=2), encoding="utf-8")
    return destino


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    pasta = RAIZ / "dados" / "conferencia"
    for tsv in sorted(pasta.glob("*.tsv")):
        destino = aplicar(tsv)
        d = json.loads(destino.read_text(encoding="utf-8"))
        vagas = sum(c["vagas_total"] or 0 for c in d["cargos"])
        sem_sal = sum(1 for c in d["cargos"] if c["salario"] is None)
        print(f"{tsv.stem}: {len(d['cargos'])} cargos, {vagas} vagas, {sem_sal} sem salário")


if __name__ == "__main__":
    main()
