"""Monta rascunhos de concursos (formato extrator/schema.py) a partir de resumos de notícias.

Uso: python -I scripts/montar_de_resumos.py
Entrada: dados/descoberta/sel.json (lista) e dados/descoberta/textos.json (texto de cada notícia)
Saída:  dados/rascunhos/<slug>.json + relatório no terminal

Isto é um atalho para popular o site sem custo. Os dados NÃO foram conferidos no edital:
cada concurso sai com alerta e aviso para o visitante conferir o edital oficial.
Ajustes manuais ficam em dados/descoberta/ajustes.json (aplicados por cima do rascunho).
"""

import json
import re
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "extrator"))
from schema import Concurso  # noqa: E402

MESES = {m: i + 1 for i, m in enumerate(
    ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"])}


def sem_acento(s: str) -> str:
    return unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", sem_acento(s)).strip("-")


def valor(txt: str) -> float:
    return float(txt.replace(".", "").replace(",", "."))


def data_iso(d: str, m: str, a: str) -> str:
    return f"{int(a):04d}-{MESES[m.lower()]:02d}-{int(d):02d}"


DATA = r"(\d{1,2})º? de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?: de (\d{4}))?"


def datas(texto: str) -> list[tuple[int, str]]:
    """Todas as datas por extenso, com posição. Datas sem ano herdam o ano da próxima com ano."""
    achadas = list(re.finditer(DATA, texto, re.I))
    res = []
    for i, m in enumerate(achadas):
        ano = m.group(3)
        if not ano:
            prox = next((x.group(3) for x in achadas[i + 1:] if x.group(3)), None)
            ano = prox or "2026"
        res.append((m.start(), data_iso(m.group(1), m.group(2), ano)))
    return res


# ---------- escolaridade e área a partir do nome do cargo ----------
REGRAS_ESCOLARIDADE = [
    ("tecnico", r"\btecnic[oa]\b(?! administrativo nivel superior)(?! superior)|topograf"),
    ("superior", r"[a-z]+ologo\b|cientista|epidemiologista|programador|direito|administracao publica|gestao (ambiental|de recursos)|tecnologia da informacao|economico|coordenador|assessor juridico|odontolog|medic|enfermeir|engenheir|analista|arquitet|assistente social|psicolog|nutricion|fisioterap|fonoaud|farmaceut|dentista|odont|contador|advogad|procurador|auditor|biolog|biomedic|economist|geograf|geolog|historiador|jornalist|pedagog|professor|veterinar|terapeuta|bibliotec|arquivist|turismolog|museolog|sociolog|publicit|relacoes publicas|supervisor|orientador educacional|controlador interno|educador fisico|neuro|nivel superior|cirurgi|docente|psicopedagog|agronom|zootecn|quimic|fisic[oa]\b|estatistic|administrador|diretor|coordenador pedag|inspetor escolar|especialista|pregoeiro|ouvidor|controlador|gestor|cientifico|pesquisador|cerimonial"),
    ("fundamental", r"coletor|rocador|sepultador|padeiro|tratorista|frentista|ferreiro|tratador|apreensor|barqueiro|servicos gerais|servico gerais|\bgari\b|coveiro|vigia|pedreiro|pintor|operario|copeir|cozinh|servente|merendeir|ajudante|soldador|mecanic|operador de (maquina|motoniveladora|retro|pa )|bombeiro hidraulico|jardineir|carpinteir|braçal|bracal|lavador|borracheir|marceneir|serralheir|calceteir|zelador|porteiro|eletricista|encanador|motorista|auxiliar de manutencao|continuo|faxin|auxiliar de cozinha|lavadeir|costureir|artesao|calceteiro"),
    ("medio", r"agente|assistente|auxiliar|fiscal|guarda|escriturari|oficial|recepcion|monitor|cuidador|educador social|tesoureir|visitador|secretari|atendente|digitador|almoxarif|telefonist|inspetor|operador|instrutor|orientador social|cadete|soldado|aluno|socorrista|condutor|tecnico administrativo|controle interno"),
]

REGRAS_AREA = [
    ("saúde", r"medic|enferm|odont|dentista|saude|farmac|fisioterap|fonoaud|nutricion|psicolog|terapeuta|biomedic|radiolog|laborator|endemias|epidemiolog|sanitar|hospital|socorrista|cuidador|veterinar|acupuntura|bucal|imobilizacao"),
    ("educação", r"professor|docente|pedagog|educacao|escolar|monitor|educador(?! social)|ensino|orientador educacional|supervisor|diretor de escola|bibliotec|instrutor|neuropsicoped"),
    ("segurança", r"guarda|vigia|seguranca|defesa civil|transito|bombeiro civil|cadete|soldado|policia|vigilant"),
    ("engenharia", r"engenheir|arquitet|topograf|edificac|agrimens|geolog|urbanis|agronom"),
    ("TI", r"sistemas|informatica|tecnologia da informacao|\bti\b|programador|desenvolvedor|dados"),
    ("jurídica", r"advogad|procurador|juridic|direito|oficial de justica|escrevente"),
    ("fiscalização", r"fiscal|auditor|tributo|fazend|posturas|controle interno|controlador"),
    ("assistência social", r"assistente social|social|cras|creas"),
    ("operacional", r"servicos gerais|gari|coveiro|pedreiro|pintor|operario|copeir|cozinh|servente|merendeir|ajudante|soldador|mecanic|operador|bombeiro hidraulico|jardineir|motorista|eletricista|manutencao|zelador|porteiro|lavador|artesao|encanador"),
]


def escolaridade_de(nome: str, nivel_secao: str | None) -> tuple[str, bool]:
    """Devolve (escolaridade, inferida?)."""
    if nivel_secao:
        return nivel_secao, False
    n = sem_acento(nome)
    for esc, regra in REGRAS_ESCOLARIDADE:
        if re.search(regra, n):
            return esc, True
    return "medio", True


def area_de(nome: str) -> str:
    n = sem_acento(nome)
    for area, regra in REGRAS_AREA:
        if re.search(regra, n):
            return area
    return "administrativa"


def nivel_do_cabecalho(linha: str) -> str | None:
    l = sem_acento(linha)
    if "tecnico" in l:
        return "tecnico"
    if "superior" in l:
        return "superior"
    if "medio" in l:
        return "medio"
    if "fundamental" in l or "alfabetizado" in l:
        return "fundamental"
    return None


# ---------- cargos ----------
ITEM = re.compile(r"^- (.+) \(([^()]+)\)\s*$")


def cargos_de(texto: str) -> list[dict]:
    # O texto às vezes cola o cabeçalho de nível no fim do item anterior: "...(20 vagas)Nível médio técnico"
    texto = re.sub(r"\)(Nível [^\n]+)", r")\n\1", texto)
    texto = re.sub(r"\)([A-ZÁÉÍÓÚ][^\n]{0,60}?)\n- ", r")\n\1\n- ", texto)
    texto = re.sub(r"\)(?=[A-ZÁÉÍÓÚ])", ")\n", texto)
    # "- TesoureiroA jornada varia..." -> separa o último item do parágrafo seguinte
    texto = re.sub(r"([a-zà-ú])(?=(A|As|O|Os|Para|Há|Na|No|Nos|Em|Conforme|Todos|Todas|Cada|Com|Durante|Segundo|Também|Além|Ensino|Nível) )", r"\1\n", texto)
    nivel = None
    cargos = []
    for linha in texto.splitlines():
        linha = linha.strip()
        if not linha:
            continue
        if not linha.startswith("- "):
            if len(linha) < 70 and re.match(r"(?i)(n[ií]vel|ensino|escolaridade)", linha):
                nivel = nivel_do_cabecalho(linha)
            continue
        m = ITEM.match(linha)
        if m:
            nome_completo, info = m.group(1).strip(), m.group(2)
        else:
            nome_completo, info = linha[2:].strip(), ""
        if nome_completo.lower().startswith(("sede", "subsede", "edital")) or len(nome_completo) > 140:
            continue
        info_l = sem_acento(info)
        num = re.match(r"(\d[\d.]*) vaga", info_l)
        vagas = int(num.group(1).replace(".", "")) if num else None
        cr = ("reserva" in info_l) or info_l.strip() in ("cr", "cr)") or "+ cr" in info_l
        esp_parenteses = None
        if info and vagas is None and not cr:
            # "Dentista (Endodontia)": o parêntese é a especialidade, não as vagas
            esp_parenteses = info
        # "Professor I - Ciências" -> nome + especialidade
        partes = re.split(r" - |, (?=[A-ZÁÉÍÓÚ])|, (?=área |especialidade: |subárea )| na área de ", nome_completo, maxsplit=1)
        nome, esp = (partes[0], partes[1]) if len(partes) == 2 else (nome_completo, None)
        if esp_parenteses:
            esp = f"{esp}, {esp_parenteses}" if esp else esp_parenteses
        if esp:
            esp = re.sub(r"^(área de|área|especialidade:|subárea)\s+", "", esp.strip())
        esc, inferida = escolaridade_de(nome_completo, nivel)
        cargos.append({
            "nome": nome.strip(), "especialidade": esp.strip() if esp else None,
            "escolaridade": esc, "area": area_de(nome_completo), "requisitos": [],
            "vagas_total": vagas, "vagas_pcd": None, "vagas_negros": None, "cadastro_reserva": cr,
            "vagas_por_local": [], "salario": None, "salario_tipo": "nao_informado", "salario_observacao": None,
            "beneficios": [], "carga_horaria_semanal": None, "taxa_inscricao": None,
            "_inferida": inferida,
        })
    # Mesmo cargo em várias sedes/ESFs: soma as vagas
    juntos: dict[str, dict] = {}
    for c in cargos:
        chave = f"{c['nome']}|{c['especialidade']}"
        if chave in juntos and juntos[chave]["vagas_total"] is not None and c["vagas_total"] is not None:
            juntos[chave]["vagas_total"] += c["vagas_total"]
        elif chave not in juntos:
            juntos[chave] = c
    return list(juntos.values())


# Trecho do texto (site ou sigla) -> nome da banca
BANCAS = {
    "vunesp": "Fundação VUNESP", "fgv": "FGV Conhecimento", "ibam": "IBAM", "ibgp": "IBGP",
    "fadenor": "COTEC/FADENOR", "consulplan": "Instituto Consulplan", "ibdoprojetos": "IBDO Projetos",
    "aptaconcursos": "Apta Concursos", "institutoideap": "Instituto IDEAP", "institutoaplicativa": "Instituto Aplicativa",
    "progestap": "Progestap", "iadhed": "IADHED", "institutoindec": "INDEC", "indec": "INDEC", "institutodom": "Instituto DOM",
    "igecs": "IGECS", "avancasp": "AVANÇASP", "idcap": "IDCAP", "concursosfcc": "FCC", "indepac": "INDEPAC",
    "inepam": "INEPAM", "integribrasil": "Integri Brasil", "omconcursos": "OM Concursos", "selecon": "Instituto SELECON",
    "idib": "IDIB", "instituto ação": "Instituto Ação", "fronte concursos": "Fronte Concursos", "elo assessoria": "Elo Assessoria",
    "quadrix": "Instituto Quadrix", "ibest": "Instituto Ibest", "ibepp": "Instituto IBEPP", "fênix": "Fênix Concursos",
    "instituto mais": "Instituto Mais", "access": "Instituto ACCESS", "cepasf": "CEPASF", "fuvest": "Fuvest",
    "gl consultoria": "GL Consultoria", "idepi": "IDEPI", "conscam": "CONSCAM", "fauscs": "FAUSCS",
}


def valores(trecho: str) -> list[float]:
    return [valor(v) for v in re.findall(r"R\$\s*([\d.]+,\d{2})", trecho)]


NAO_SALARIO = r"(aux[ií]lio|abono|cesta|cart[ãa]o|ajuda de custo|bolsa|alimenta[çc][ãa]o|refei[çc][ãa]o|vale|di[áa]ria|gratifica|receber[áa])[^$]{0,40}$"


def salarios(trecho: str) -> list[float]:
    """Valores de salário mensal: ignora auxílios, bolsas, abonos e valores por hora."""
    res = []
    for m in re.finditer(r"R\$\s*([\d.]+,\d{2})", trecho):
        antes = trecho[max(0, m.start() - 60):m.start()]
        depois = trecho[m.end():m.end() + 20]
        if re.search(NAO_SALARIO, antes, re.I) or re.match(r"\s*(por|/)\s*(hora|plant)", depois, re.I):
            continue
        res.append(valor(m.group(1)))
    return res


def frases(texto: str) -> list[str]:
    """Divide em frases sem quebrar em "R$ 2.052,25" nem em "www.site.com.br"."""
    return [f for p in texto.splitlines() for f in re.split(r"(?<=[.;!?])\s+(?=[A-ZÀ-Ú])", p) if f.strip()]


def frases_com(texto: str, padrao: str) -> list[str]:
    return [f for f in frases(texto) if re.search(padrao, f, re.I)]


def montar(item: dict, texto: str) -> dict:
    # "de 21 a 23 de dezembro de 2026" -> "de 21 de dezembro a 23 de dezembro de 2026"
    t = re.sub(r"\b(\d{1,2})º? a (\d{1,2})º? de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)",
               r"\1 de \3 a \2 de \3", texto)
    tl = t.lower()
    alertas = ["Dados montados a partir de resumo de notícia, não conferidos no edital oficial."]

    # inscrições: primeiro trecho que fala de inscrições com duas datas
    ini = fim = None
    blocos = frases_com(t, r"inscri[çc][õo]es|inscrever")
    for b in blocos:
        ds = [d for _, d in datas(b)]
        if len(ds) >= 2 and "isen" not in sem_acento(b)[:40]:
            ini, fim = ds[0], ds[1]
            break
        if len(ds) == 1 and re.search(r"at[ée] ", b):
            fim = ds[0]
            break
    # prova
    prova = None
    # prioridade: a frase da prova objetiva (ou da "aplicação"); depois qualquer prova com data
    objetiva = [b for b in frases_com(t, r"provas? objetivas?|a aplica[çc][ãa]o (est[áa]|ser[áa]|ocorrer)")
                if not re.search(r"inscri|isen[çc]", b, re.I)]
    for b in objetiva + frases_com(t, r"prova.*(prevista|ocorrer|aplicad|realizad|será no dia|marcada|agendad)"):
        ds = [d for _, d in datas(b)]
        if ds:
            prova = ds[0]
            break
    # validade
    val = None
    mv = re.search(r"validade (?:de |do concurso (?:ser[áa] )?de |ser[áa] de )?(?:at[ée] )?(um|dois|1|2|tr[êe]s|3) anos?", tl)
    if mv:
        val = {"um": 1, "1": 1, "dois": 2, "2": 2, "três": 3, "tres": 3, "3": 3}[mv.group(1)]
    # banca / site
    site = None
    ms = re.search(r"(www\.[a-z0-9.\-/]+|[a-z0-9\-]+\.(?:com|org|net)\.br[a-z0-9/\-]*)", tl)
    if ms:
        site = ms.group(1).rstrip(".")
    banca = next((nome for dom, nome in BANCAS.items() if dom in tl), None)
    mb = None if banca else re.search(r"pelo site (?:da |do |de )?(?:organizadora |banca )?([A-Z][\wÀ-ú\- ]{2,60}?)(?:,|\.| de | das | entre | até | no |$)", t)
    if mb and not mb.group(1).lower().startswith("www"):
        banca = mb.group(1).strip()
    # salários e taxas
    trecho_sal = " ".join(f for f in frases_com(t, r"sal[áa]ri|remunera|vencimento|subs[ií]dio|ganho") if not re.search(r"taxa|isen", f, re.I))
    sal = salarios(trecho_sal)
    trecho_taxa = " ".join(frases_com(t, r"taxa"))
    taxas = valores(trecho_taxa)
    hora = not sal and bool(re.search(r"por hora", sem_acento(trecho_sal)))

    cargos = cargos_de(t)
    if not cargos:
        alertas.append("Lista de cargos não identificada automaticamente.")
    # Um cargo só (ou todos com o mesmo valor): aplica salário e taxa direto no cargo
    if sal and not hora and (len(cargos) == 1 or len(set(sal)) == 1):
        for c in cargos:
            c["salario"] = sal[0]
            c["salario_tipo"] = "mensal"
    if taxas and len(set(taxas)) == 1:
        for c in cargos:
            c["taxa_inscricao"] = taxas[0]
    inferidas = [c["nome"] for c in cargos if c.pop("_inferida")]
    if inferidas:
        alertas.append(f"Escolaridade deduzida pelo nome do cargo em {len(inferidas)} cargo(s).")

    nome_cidade = None
    mc = re.search(r"Prefeitura (?:Municipal )?(?:da Estância (?:Turística|Balneária|Hidromineral) )?(?:de |do |da |dos )([A-ZÀ-Ú][^,.(]+?)(?:,| \(|\.| no | em | -| abriu| abre| divulgou| tornou| realiza| anunciou| publicou)", t)
    orgao = item["orgao"]
    if mc and "Prefeitura" in orgao:
        nome_cidade = mc.group(1).strip()
    mcid = re.search(r"Prefeitura (?:da |do |de )?(?:Estância [A-Za-zÀ-ú]+ de |Município de |Município da Estância [A-Za-zÀ-ú]+ de )?(.+)$", orgao)
    if "Prefeitura" in orgao or "Município" in orgao or "Câmara" in orgao:
        cand = re.sub(r"^(Prefeitura|Câmara)( Municipal)?( da Estância Turística| do Município| da Estância Balneária)?( de| do| da| dos)? ", "", orgao)
        cand = re.sub(r"^Município da Estância Balneária de ", "", cand)
        cand = re.sub(r"^Estância Turística de ", "", cand)
        nome_cidade = cand.strip()
    esfera = "municipal"
    o = sem_acento(orgao)
    if re.search(r"universidade federal|instituto federal|hospital de forca aerea|ufla|ufmg|ufv|ufabc|unifesp|ifsp|ifmg|conselho regional|crp|crf|coren", o):
        esfera = "federal"
    elif re.search(r"estado|seduc|pmmg|policia militar|tribunal|cetesb|sp-aguas|fhemig|uerj|usp|unesp|unicamp|ipa -|instituto de pesquisas ambientais|fundacao clovis", o):
        esfera = "estadual"
    if esfera != "municipal":
        nome_cidade = None

    smin = min(sal) if sal and not hora else None
    smax = max(sal) if sal and not hora else None
    return {
        "orgao": re.sub(r"^[A-Z/0-9\-]+ - ", "", orgao) if " - " in orgao else orgao,
        "esfera": esfera, "municipio": nome_cidade, "uf": item["uf"],
        "numero_edital": None, "banca": banca, "site_inscricao": site,
        "inscricao_inicio": ini, "inscricao_fim": fim, "isencao_prazo": None,
        "data_prova": prova, "local_prova": None, "etapas": [], "validade_anos": val,
        "salario_min": smin, "salario_max": smax,
        "taxa_min": min(taxas) if taxas else None, "taxa_max": max(taxas) if taxas else None,
        "cargos": cargos, "provas": [], "resumo": "",
        "campos_ausentes": [], "alertas": alertas,
    }


def moeda(v: float) -> str:
    return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def data_br(iso: str) -> str:
    a, m, d = iso.split("-")
    return f"{int(d)}/{int(m)}/{a}"


def resumo_simples(d: dict) -> str:
    """Resumo em português simples, montado só com o que já foi extraído (nada inventado)."""
    vagas = sum(c["vagas_total"] or 0 for c in d["cargos"])
    n = len(d["cargos"])
    niveis = [x for x in ["fundamental", "medio", "tecnico", "superior"] if any(c["escolaridade"] == x for c in d["cargos"])]
    nomes_nivel = {"fundamental": "fundamental", "medio": "médio", "tecnico": "técnico", "superior": "superior"}
    partes = []
    oque = f"{vagas} vagas" if vagas else "vagas"
    if any(c["cadastro_reserva"] for c in d["cargos"]):
        oque += " e cadastro reserva" if vagas else " em cadastro reserva"
    cargos_txt = f"em {n} cargos" if n > 1 else (f"para {d['cargos'][0]['nome']}" if n == 1 else "")
    partes.append(f"{d['orgao']} abriu concurso com {oque} {cargos_txt}".strip() + ".")
    if niveis:
        if len(niveis) == 1:
            partes.append(f"Exige nível {nomes_nivel[niveis[0]]}.")
        else:
            partes.append(f"Tem cargos do nível {nomes_nivel[niveis[0]]} ao {nomes_nivel[niveis[-1]]}.")
    if d["salario_min"] and d["salario_max"] and d["salario_min"] != d["salario_max"]:
        partes.append(f"Os salários vão de {moeda(d['salario_min'])} a {moeda(d['salario_max'])}.")
    elif d["salario_max"]:
        partes.append(f"O salário é de {moeda(d['salario_max'])}.")
    if d["inscricao_fim"]:
        partes.append(f"Inscrições até {data_br(d['inscricao_fim'])}.")
    return " ".join(partes)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    pasta = RAIZ / "dados" / "descoberta"
    sel = json.loads((pasta / "sel.json").read_text(encoding="utf-8"))
    textos = json.loads((pasta / "textos.json").read_text(encoding="utf-8"))
    ajustes_arq = pasta / "ajustes.json"
    ajustes = json.loads(ajustes_arq.read_text(encoding="utf-8")) if ajustes_arq.exists() else {}
    saida = RAIZ / "dados" / "rascunhos"
    saida.mkdir(parents=True, exist_ok=True)
    pular = set(ajustes.get("_pular", []))
    for item in sel:
        i = str(item["id"])
        if i in pular:
            continue
        d = montar(item, textos[i])
        aj = ajustes.get(i, {})
        cargos_aj = aj.pop("cargos_patch", {})
        d.update(aj)
        for idx, patch in cargos_aj.items():
            if idx == "*":
                for c in d["cargos"]:
                    c.update(patch)
            else:
                d["cargos"][int(idx)].update(patch)
        if not d["resumo"]:
            d["resumo"] = resumo_simples(d)
        Concurso(**d)  # valida
        base = d["municipio"] or d["orgao"]
        s = slug(f"{base}-{item['uf']}-{i}")
        (saida / f"{s}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
        flag = "" if d["inscricao_fim"] and d["cargos"] else "  <-- REVISAR"
        print(f"{i:>3} {item['uf']} {s[:42]:42} cargos={len(d['cargos']):3} insc={d['inscricao_inicio']}..{d['inscricao_fim']} prova={d['data_prova']} sal={d['salario_min']}-{d['salario_max']} taxa={d['taxa_min']}-{d['taxa_max']} val={d['validade_anos']} banca={d['banca']}{flag}")


if __name__ == "__main__":
    main()
