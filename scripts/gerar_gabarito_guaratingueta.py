"""Gabarito (amostra) do edital de Guaratinguetá 001/2026: 86 cargos; conferimos 6 de níveis diferentes."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "extrator"))
from schema import Concurso

def cargo(nome, esc, area, req, vagas, pcd, negros, salario, tipo, carga, taxa):
    return {"nome": nome, "especialidade": None, "escolaridade": esc, "area": area, "requisitos": req,
            "vagas_total": vagas, "vagas_pcd": pcd, "vagas_negros": negros, "cadastro_reserva": vagas is None,
            "vagas_por_local": [], "salario": salario, "salario_tipo": tipo, "salario_observacao": None,
            "beneficios": [], "carga_horaria_semanal": carga, "taxa_inscricao": taxa}

d = {
  "orgao": "Prefeitura Municipal da Estância Turística de Guaratinguetá", "esfera": "municipal",
  "municipio": "Guaratinguetá", "uf": "SP", "numero_edital": "001/2026", "banca": "Fundação VUNESP",
  "site_inscricao": "www.vunesp.com.br", "inscricao_inicio": "2026-11-16", "inscricao_fim": "2026-12-15",
  "isencao_prazo": "16 a 20/11/2026 (CadÚnico e outras hipóteses da Lei Municipal 5.767/2025)",
  "data_prova": "2027-02-21", "local_prova": "Guaratinguetá/SP",
  "etapas": ["Prova objetiva", "Prova prático-profissional (alguns cargos)", "Avaliação de títulos (alguns cargos)"],
  "validade_anos": 2,
  "cargos": [
    cargo("Ajudante Geral", "fundamental", "operacional", ["Ensino fundamental"], None, None, None, 2054.30, "mensal", 44, 65.00),
    cargo("Auxiliar de Serviços Gerais", "fundamental", "operacional", ["Ensino fundamental"], 5, 1, 1, 2019.39, "mensal", 44, 65.00),
    cargo("Escriturário", "medio", "administrativa", ["Ensino médio"], 20, 1, 4, 2696.78, "mensal", 44, 80.00),
    cargo("Agente de Trânsito", "medio", "segurança", ["Ensino médio", "CNH categoria A/B"], 1, None, None, 3172.66, "mensal", 44, 80.00),
    cargo("Dentista de Saúde da Família", "superior", "saúde", ["Superior em Odontologia", "Registro no CRO"], 1, None, None, 9625.81, "mensal", 40, 115.00),
    cargo("Médico Clínico Geral", "superior", "saúde", ["Superior em Medicina", "Registro no CRM"], 1, None, None, 101.52, "hora", None, 115.00),
  ],
  "provas": [], "resumo": "", "campos_ausentes": [],
  "alertas": ["Gabarito parcial: 6 de 86 cargos conferidos", "PDF obtido de agregador (acheconcursos), não da fonte oficial"],
}
Concurso(**d)
out = Path(__file__).resolve().parent.parent / "dados" / "gabarito" / "guaratingueta-geral-2026.json"
out.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
print("ok", out.name)
