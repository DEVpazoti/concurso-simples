"""Formato padronizado de um concurso, extraído do edital.

Este é o "contrato" central do produto: o site, os filtros, os alertas e o
gerador de simulados leem tudo a partir deste formato.
"""

from typing import Literal, Optional

from pydantic import BaseModel, Field

Escolaridade = Literal["fundamental", "medio", "tecnico", "superior"]
Esfera = Literal["municipal", "estadual", "federal"]


class VagaLocal(BaseModel):
    """Concursos estaduais/regionais dividem vagas por região. Quem mora em Barueri
    precisa achar a vaga da 'Circunscrição de Osasco' ao buscar pela sua cidade."""
    local: str = Field(description="Nome da região/lotação como no edital, ex: '04ª C.J. - Osasco'")
    municipios: list[str] = Field(description="Todos os municípios abrangidos por esta lotação")
    vagas: Optional[int] = Field(description="null se só cadastro reserva")
    cadastro_reserva: bool


class Cargo(BaseModel):
    nome: str
    especialidade: Optional[str] = Field(description="Ex: 'Matemática' em 'Professor II - Matemática'; null se não houver")
    escolaridade: Escolaridade
    area: str = Field(description="Área ampla: saúde, educação, segurança, administrativa, TI, jurídica, engenharia, operacional...")
    requisitos: list[str] = Field(description="Requisitos objetivos (formação, CNH, idade, registro em conselho...)")
    vagas_total: Optional[int] = Field(description="Número de vagas imediatas; null se só cadastro reserva ou não informado")
    vagas_pcd: Optional[int]
    vagas_negros: Optional[int]
    cadastro_reserva: bool
    vagas_por_local: list[VagaLocal] = Field(description="Distribuição por região/lotação; lista vazia se o concurso é de um local só")
    salario: Optional[float] = Field(description="Valor em reais, na unidade indicada em salario_tipo; null se o edital não informa")
    salario_tipo: Literal["mensal", "hora", "hora_aula", "nao_informado"]
    salario_observacao: Optional[str] = Field(description="Ex: '+ 20% de HTC', 'valor de jan/2026', 'inclui gratificações'")
    beneficios: list[str]
    carga_horaria_semanal: Optional[int]
    taxa_inscricao: Optional[float]


class Disciplina(BaseModel):
    nome: str
    questoes: Optional[int]
    peso: Optional[float]
    topicos: list[str] = Field(description="Principais tópicos do conteúdo programático, resumidos (no máximo ~10)")


class Prova(BaseModel):
    cargos: list[str] = Field(description="Nomes dos cargos que fazem esta prova; ['todos'] se for comum a todos")
    total_questoes: Optional[int]
    duracao_horas: Optional[float]
    nota_minima: Optional[str] = Field(description="Critério de aprovação como escrito, ex: '50 pontos de 100'")
    disciplinas: list[Disciplina]


class Concurso(BaseModel):
    orgao: str = Field(description="Ex: Prefeitura Municipal de Jacareí")
    esfera: Esfera
    municipio: Optional[str] = Field(description="Município do órgão; null para órgãos estaduais/federais sem município")
    uf: str
    numero_edital: Optional[str]
    banca: Optional[str]
    site_inscricao: Optional[str]
    inscricao_inicio: Optional[str] = Field(description="Data ISO AAAA-MM-DD")
    inscricao_fim: Optional[str] = Field(description="Data ISO AAAA-MM-DD")
    isencao_prazo: Optional[str] = Field(description="Prazo/condição para pedir isenção da taxa, resumido")
    data_prova: Optional[str] = Field(description="Data ISO AAAA-MM-DD da prova objetiva (prevista)")
    local_prova: Optional[str]
    etapas: list[str] = Field(description="Ex: ['Prova objetiva', 'Redação', 'TAF', 'Avaliação psicológica']")
    validade_anos: Optional[float]
    salario_min: Optional[float] = Field(description="Menor salário mensal do concurso, quando o edital traz uma faixa geral; null se não houver")
    salario_max: Optional[float] = Field(description="Maior salário mensal do concurso, quando o edital traz uma faixa geral; null se não houver")
    taxa_min: Optional[float] = Field(description="Menor taxa de inscrição do concurso; null se não houver")
    taxa_max: Optional[float] = Field(description="Maior taxa de inscrição do concurso; null se não houver")
    cargos: list[Cargo]
    provas: list[Prova]
    resumo: str = Field(description="2-3 frases simples para um leigo: o que é, para quem serve, o destaque")
    campos_ausentes: list[str] = Field(description="Informações importantes que o documento NÃO traz (ex: salario, conteudo_programatico)")
    alertas: list[str] = Field(description="Inconsistências, retificações, textos riscados ou trechos ambíguos que precisam de revisão humana")
