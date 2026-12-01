"""Gabaritos conferidos à mão (lote 2) + migração dos gabaritos do lote 1 para o schema novo."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "extrator"))
from schema import Concurso

G = Path(__file__).resolve().parent.parent / "dados" / "gabarito"

# --- migração lote 1
for nome, tipo in [("jacarei-defesa-civil-2026", "mensal"), ("sp-gcm-2026", "nao_informado")]:
    d = json.loads((G / f"{nome}.json").read_text(encoding="utf-8"))
    for c in d["cargos"]:
        c.setdefault("especialidade", None); c.setdefault("vagas_por_local", [])
        c.setdefault("salario_tipo", tipo); c.setdefault("salario_observacao", None)
    Concurso(**d)
    (G / f"{nome}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")

# --- TJ-SP Oficial de Justiça
def local(nome, municipios, vagas):
    return {"local": nome, "municipios": municipios, "vagas": vagas, "cadastro_reserva": True}

tjsp = {
  "orgao": "Tribunal de Justiça do Estado de São Paulo", "esfera": "estadual", "municipio": None, "uf": "SP",
  "numero_edital": "01/2026", "banca": "Fundação VUNESP", "site_inscricao": "www.vunesp.com.br",
  "inscricao_inicio": "2026-10-28", "inscricao_fim": "2026-12-10",
  "isencao_prazo": "Redução de 50% da taxa para estudantes com renda < 2 salários mínimos ou desempregados; pedido de 28 a 30/10/2026",
  "data_prova": "2027-03-14", "local_prova": "Comarca sede de cada Região Administrativa Judiciária",
  "etapas": ["Prova objetiva (70 questões)", "Prova discursiva (2 questões)"], "validade_anos": 2,
  "cargos": [{
    "nome": "Oficial de Justiça", "especialidade": None, "escolaridade": "superior", "area": "jurídica",
    "requisitos": ["Ensino superior completo em qualquer área", "18 anos até a posse"],
    "vagas_total": 132, "vagas_pcd": 11, "vagas_negros": 33, "cadastro_reserva": True,
    "vagas_por_local": [
      local("02ª C.J. - São Bernardo do Campo", ["São Bernardo do Campo", "Diadema"], 8),
      local("03ª C.J. - Santo André", ["Santo André", "Mauá", "Ribeirão Pires", "Rio Grande da Serra", "São Caetano do Sul"], 6),
      local("04ª C.J. - Osasco", ["Osasco", "Barueri", "Carapicuíba", "Jandira", "Santana de Parnaíba"], 25),
      local("08ª C.J. - Campinas", ["Campinas", "Cosmópolis", "Paulínia", "Valinhos"], 18),
      local("44ª C.J. - Guarulhos", ["Guarulhos", "Arujá", "Mairiporã", "Santa Isabel"], 25),
      local("45ª C.J. - Mogi das Cruzes", ["Mogi das Cruzes", "Ferraz de Vasconcelos", "Guararema", "Itaquaquecetuba", "Poá", "Suzano"], 25),
      local("52ª C.J. - Itapecerica da Serra", ["Itapecerica da Serra", "Cotia", "Embu das Artes", "Embu-Guaçu", "Itapevi", "Taboão da Serra", "Vargem Grande Paulista"], 25),
    ],
    "salario": 9856.95, "salario_tipo": "mensal",
    "salario_observacao": "Vencimentos + vantagens, valor de jan/2026",
    "beneficios": ["Auxílio-alimentação", "Auxílio-saúde", "Auxílio-transporte"],
    "carga_horaria_semanal": 40, "taxa_inscricao": 96.00}],
  "provas": [{"cargos": ["todos"], "total_questoes": 70, "duracao_horas": 5,
    "nota_minima": "50% em Língua Portuguesa e em Conhecimentos Específicos, e nota final >= 5 de 10",
    "disciplinas": [{"nome": n, "questoes": None, "peso": 1, "topicos": []} for n in
                    ["Língua Portuguesa", "Conhecimentos Específicos", "Conhecimentos Gerais"]]}],
  "resumo": "", "campos_ausentes": [],
  "alertas": [
    "Salário em número (R$ 9.856,95) diverge do valor por extenso (nove mil, cento e cinquenta e sete reais e oitenta e dois centavos)",
    "PDF obtido de terceiro (QConcursos) com página de publicidade; o trecho do Diário da Justiça inclui gabarito de outro concurso",
    "Edital 'disponibilizado novamente por erro de publicação'",
  ]}

# --- São José dos Campos - Professores
def prof2(esp):
    return {"nome": "Professor II", "especialidade": esp, "escolaridade": "superior", "area": "educação",
            "requisitos": [f"Licenciatura plena com habilitação em {esp}"], "vagas_total": 1, "vagas_pcd": None,
            "vagas_negros": None, "cadastro_reserva": False, "vagas_por_local": [], "salario": 24.38,
            "salario_tipo": "hora_aula", "salario_observacao": "+ Hora de Trabalho Coletivo (HTC) de 20% do vencimento base",
            "beneficios": [], "carga_horaria_semanal": None, "taxa_inscricao": 98.80}

prof1 = prof2(None) | {"nome": "Professor I", "vagas_total": 10,
         "requisitos": ["Licenciatura plena com habilitação para educação infantil e anos iniciais do fundamental"]}
sjc = {
  "orgao": "Prefeitura Municipal de São José dos Campos", "esfera": "municipal", "municipio": "São José dos Campos",
  "uf": "SP", "numero_edital": "02/2025", "banca": "FGV",
  "site_inscricao": "https://conhecimento.fgv.br/concursos/prefsjceducacao25",
  "inscricao_inicio": "2026-01-05", "inscricao_fim": "2026-02-03",
  "isencao_prazo": "05 a 07/01/2026, para famílias de baixa renda inscritas no CadÚnico (Lei Municipal 10.662/2023)",
  "data_prova": "2026-03-29", "local_prova": "São José dos Campos/SP",
  "etapas": ["Prova objetiva", "Redação", "Avaliação de títulos"], "validade_anos": 1,
  "cargos": [prof1] + [prof2(e) for e in ["Artes", "Ciências", "Educação Física", "Geografia", "História", "Inglês", "Matemática", "Português"]],
  "provas": [
    {"cargos": ["Professor I"], "total_questoes": 60, "duracao_horas": 4.5, "nota_minima": None,
     "disciplinas": [{"nome": "Conhecimentos Gerais", "questoes": 30, "peso": 1, "topicos": []},
                     {"nome": "Conhecimentos Específicos", "questoes": 30, "peso": 1, "topicos": []}]},
    {"cargos": ["Professor II"], "total_questoes": 70, "duracao_horas": 4.5, "nota_minima": None,
     "disciplinas": [{"nome": "Conhecimentos Gerais", "questoes": 40, "peso": 1, "topicos": []},
                     {"nome": "Conhecimentos Específicos", "questoes": 30, "peso": 1, "topicos": []}]}],
  "resumo": "", "campos_ausentes": ["carga_horaria_semanal"],
  "alertas": ["Edital nº 02/2025 retificado em 23/01/2026 (durante as inscrições)",
              "Remuneração por hora-aula, não mensal"]}
sjc["cargos"][0]["especialidade"] = None

for nome, dados in [("tjsp-oficial-justica-2026", tjsp), ("sjc-educacao-2026", sjc)]:
    Concurso(**dados)
    (G / f"{nome}.json").write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
print("4 gabaritos válidos:", sorted(p.name for p in G.glob("*.json")))
