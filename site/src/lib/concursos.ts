// Tipos espelham extrator/schema.py — o "contrato" central do produto.
import dados from "@/data/concursos.json";

export type Escolaridade = "fundamental" | "medio" | "tecnico" | "superior";
export type SalarioTipo = "mensal" | "hora" | "hora_aula" | "nao_informado";

export interface VagaLocal {
  local: string;
  municipios: string[];
  vagas: number | null;
  cadastro_reserva: boolean;
}

export interface Cargo {
  nome: string;
  especialidade: string | null;
  escolaridade: Escolaridade;
  area: string;
  requisitos: string[];
  vagas_total: number | null;
  vagas_pcd: number | null;
  vagas_negros: number | null;
  cadastro_reserva: boolean;
  vagas_por_local: VagaLocal[];
  salario: number | null;
  salario_tipo: SalarioTipo;
  salario_observacao: string | null;
  beneficios: string[];
  carga_horaria_semanal: number | null;
  taxa_inscricao: number | null;
}

export interface Disciplina {
  nome: string;
  questoes: number | null;
  peso: number | null;
  topicos: string[];
}

export interface Prova {
  cargos: string[];
  total_questoes: number | null;
  duracao_horas: number | null;
  nota_minima: string | null;
  disciplinas: Disciplina[];
}

export interface Concurso {
  slug: string;
  /** Página do concurso na banca (link direto). null = não encontrado ainda */
  inscricao_url: string | null;
  edital_url: string | null;
  aviso: string | null;
  /** false = montado de resumo de notícia, ainda não conferido no edital */
  conferido: boolean;
  orgao: string;
  esfera: "municipal" | "estadual" | "federal";
  municipio: string | null;
  uf: string;
  numero_edital: string | null;
  banca: string | null;
  site_inscricao: string | null;
  inscricao_inicio: string | null;
  inscricao_fim: string | null;
  isencao_prazo: string | null;
  data_prova: string | null;
  local_prova: string | null;
  etapas: string[];
  validade_anos: number | null;
  salario_min: number | null;
  salario_max: number | null;
  taxa_min: number | null;
  taxa_max: number | null;
  cargos: Cargo[];
  provas: Prova[];
  resumo: string;
  campos_ausentes: string[];
  alertas: string[];
}

export const concursos = dados as Concurso[];

export function buscarConcurso(slug: string): Concurso | undefined {
  return concursos.find((c) => c.slug === slug);
}

// ---------- Situação do concurso ----------

export type Situacao = "aberto" | "em_breve" | "aguardando_prova" | "encerrado" | "sem_data";

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  aberto: "Inscrições abertas",
  em_breve: "Inscrições em breve",
  aguardando_prova: "Inscrições encerradas",
  encerrado: "Encerrado",
  sem_data: "Datas não informadas",
};

export function hojeISO(): string {
  // Data de hoje no fuso de São Paulo, no formato AAAA-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export function situacao(c: Concurso, hoje = hojeISO()): Situacao {
  const { inscricao_inicio: ini, inscricao_fim: fim, data_prova: prova } = c;
  if (!ini && !fim) return "sem_data";
  if (ini && hoje < ini) return "em_breve";
  if (fim && hoje <= fim) return "aberto";
  if (prova && hoje <= prova) return "aguardando_prova";
  return "encerrado";
}

export const ORDEM_SITUACAO: Record<Situacao, number> = {
  aberto: 0,
  em_breve: 1,
  sem_data: 2,
  aguardando_prova: 3,
  encerrado: 4,
};

export function diasAte(dataISO: string, hoje = hojeISO()): number {
  const ms = Date.parse(dataISO + "T00:00:00Z") - Date.parse(hoje + "T00:00:00Z");
  return Math.round(ms / 86_400_000);
}

// ---------- Formatação ----------

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarMoeda(valor: number): string {
  return moeda.format(valor);
}

export function formatarData(dataISO: string | null, comAno = true): string {
  if (!dataISO) return "não informada";
  const [a, m, d] = dataISO.split("-").map(Number);
  const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  return comAno ? `${d} ${meses[m - 1]} ${a}` : `${d} ${meses[m - 1]}`;
}

export function formatarSalario(cargo: Pick<Cargo, "salario" | "salario_tipo">): string {
  if (cargo.salario == null || cargo.salario_tipo === "nao_informado") return "Salário não informado";
  const valor = formatarMoeda(cargo.salario);
  if (cargo.salario_tipo === "hora_aula") return `${valor} por hora-aula`;
  if (cargo.salario_tipo === "hora") return `${valor} por hora`;
  return `${valor} por mês`;
}

/**
 * Destaque de salário para o card: maior salário mensal dos cargos; se os cargos não têm salário,
 * usa a faixa geral do concurso; por último, o primeiro valor por hora.
 */
export function destaqueSalario(cargos: Cargo[], c?: Pick<Concurso, "salario_min" | "salario_max">): string {
  const mensais = cargos.filter((x) => x.salario_tipo === "mensal" && x.salario != null);
  if (mensais.length) {
    const max = Math.max(...mensais.map((x) => x.salario!));
    return mensais.length > 1 && new Set(mensais.map((x) => x.salario)).size > 1
      ? `até ${formatarMoeda(max)}/mês`
      : `${formatarMoeda(max)}/mês`;
  }
  if (c?.salario_max) {
    return c.salario_min && c.salario_min !== c.salario_max
      ? `até ${formatarMoeda(c.salario_max)}/mês`
      : `${formatarMoeda(c.salario_max)}/mês`;
  }
  const outro = cargos.find((x) => x.salario != null);
  return outro ? formatarSalario(outro) : "Salário não informado";
}

/** Faixa de salário por extenso: "R$ 1.621,00 a R$ 8.628,87 por mês". */
export function faixaSalario(c: Pick<Concurso, "salario_min" | "salario_max">): string | null {
  if (!c.salario_max) return null;
  if (!c.salario_min || c.salario_min === c.salario_max) return `${formatarMoeda(c.salario_max)} por mês`;
  return `${formatarMoeda(c.salario_min)} a ${formatarMoeda(c.salario_max)} por mês`;
}

export function formatarVagas(vagas: number | null, cr: boolean): string {
  if (vagas == null) return cr ? "Cadastro reserva" : "Vagas não informadas";
  const texto = vagas === 1 ? "1 vaga" : `${vagas.toLocaleString("pt-BR")} vagas`;
  return cr ? `${texto} + cadastro reserva` : texto;
}

export function totalVagas(cargos: Cargo[]): number | null {
  const comNumero = cargos.filter((c) => c.vagas_total != null);
  if (!comNumero.length) return null;
  return comNumero.reduce((s, c) => s + c.vagas_total!, 0);
}

export const ROTULO_ESCOLARIDADE: Record<Escolaridade, string> = {
  fundamental: "Fundamental",
  medio: "Médio",
  tecnico: "Técnico",
  superior: "Superior",
};

const ORDEM_ESCOLARIDADE: Escolaridade[] = ["fundamental", "medio", "tecnico", "superior"];

/** "Médio" / "Médio e superior" / "Fundamental ao superior" — sempre do menor para o maior nível. */
export function textoNiveis(cargos: Cargo[]): string {
  const niveis = ORDEM_ESCOLARIDADE.filter((e) => cargos.some((c) => c.escolaridade === e));
  if (!niveis.length) return "Não informada";
  const rotulo = (e: Escolaridade, i: number) => (i === 0 ? ROTULO_ESCOLARIDADE[e] : ROTULO_ESCOLARIDADE[e].toLowerCase());
  if (niveis.length === 1) return rotulo(niveis[0], 0);
  if (niveis.length === 2) return `${rotulo(niveis[0], 0)} e ${rotulo(niveis[1], 1)}`;
  return `${rotulo(niveis[0], 0)} ao ${rotulo(niveis[niveis.length - 1], 1)}`;
}

export function nomeCargo(c: Cargo): string {
  return c.especialidade ? `${c.nome} — ${c.especialidade}` : c.nome;
}

// ---------- Busca por cidade ----------

export function normalizarTexto(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Todas as cidades que aparecem nos concursos (sede ou região de vaga). */
export function cidadesConhecidas(lista: Concurso[]): string[] {
  const set = new Set<string>();
  for (const c of lista) {
    if (c.municipio) set.add(c.municipio);
    for (const cargo of c.cargos) for (const l of cargo.vagas_por_local) l.municipios.forEach((m) => set.add(m));
  }
  return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

/**
 * Concurso serve para quem mora na cidade se a sede é lá ou se alguma região de vaga inclui a cidade.
 * Devolve a região encontrada (para mostrar "vaga pela região de Osasco").
 */
export function relacaoComCidade(
  c: Concurso,
  cidade: string,
): { tipo: "sede" } | { tipo: "regiao"; local: VagaLocal } | { tipo: "estado" } | { tipo: "nacional" } | null {
  const alvo = normalizarTexto(cidade);
  if (!alvo) return null;
  if (c.municipio && normalizarTexto(c.municipio) === alvo) return { tipo: "sede" };
  let temRegioes = false;
  for (const cargo of c.cargos)
    for (const l of cargo.vagas_por_local) {
      temRegioes = true;
      if (l.municipios.some((m) => normalizarTexto(m) === alvo)) return { tipo: "regiao", local: l };
    }
  // Órgão com cidade definida (ex: UFLA em Lavras) só aparece para aquela cidade
  if (c.municipio || temRegioes) return null;
  // Órgão estadual/federal sem cidade nem divisão por região: vale para o estado (ou o país) todo
  if (c.esfera === "estadual") return { tipo: "estado" };
  if (c.esfera === "federal") return c.uf === "BR" ? { tipo: "nacional" } : { tipo: "estado" };
  return null;
}

/** Frase curta sobre o próximo prazo, para o card e o topo da página. */
export function frasePrazo(c: Concurso, hoje = hojeISO()): string {
  const s = situacao(c, hoje);
  const faltam = (data: string) => {
    const d = diasAte(data, hoje);
    return d === 0 ? "é hoje" : d === 1 ? "falta 1 dia" : `faltam ${d} dias`;
  };
  if (s === "em_breve" && c.inscricao_inicio) return `Inscrições abrem em ${formatarData(c.inscricao_inicio)} (${faltam(c.inscricao_inicio)})`;
  if (s === "aberto" && c.inscricao_fim) return `Inscrições até ${formatarData(c.inscricao_fim)} · ${faltam(c.inscricao_fim)}`;
  if (s === "aberto") return "Inscrições abertas";
  if (s === "aguardando_prova" && c.data_prova) return `Prova em ${formatarData(c.data_prova)}`;
  if (s === "encerrado" && c.data_prova) return `Prova realizada em ${formatarData(c.data_prova)}`;
  if (s === "encerrado" && c.inscricao_fim) return `Inscrições encerradas em ${formatarData(c.inscricao_fim)}`;
  return "Confira as datas no edital";
}

/** Link do botão de inscrição: página do concurso na banca quando conhecida; senão, o site da banca. */
export function linkInscricao(c: Concurso): { url: string; direto: boolean } | null {
  if (c.inscricao_url) return { url: c.inscricao_url, direto: true };
  if (c.site_inscricao) {
    const url = /^https?:\/\//.test(c.site_inscricao) ? c.site_inscricao : `https://${c.site_inscricao}`;
    return { url, direto: false };
  }
  return null;
}

export function capitalizar(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Concursos que interessam a quem mora no estado: os do próprio estado e os nacionais (uf "BR"). */
export function concursosDoEstado(sigla: string): Concurso[] {
  return concursos.filter((c) => c.uf === sigla || c.uf === "BR");
}

export interface ItemResumo {
  concurso: Concurso;
  situacao: Situacao;
  prazo: string;
  /** Dias até o fim das inscrições, quando abertas */
  diasRestantes: number | null;
}

/** Calcula situação e prazo (no servidor) e ordena: abertos primeiro, prazo mais curto antes. */
export function montarItens(lista: Concurso[], hoje = hojeISO()): ItemResumo[] {
  return lista
    .map((c) => {
      const s = situacao(c, hoje);
      return {
        concurso: c,
        situacao: s,
        prazo: frasePrazo(c, hoje),
        diasRestantes: s === "aberto" && c.inscricao_fim ? diasAte(c.inscricao_fim, hoje) : null,
      };
    })
    .sort(
      (a, b) =>
        ORDEM_SITUACAO[a.situacao] - ORDEM_SITUACAO[b.situacao] ||
        (a.concurso.inscricao_fim ?? "").localeCompare(b.concurso.inscricao_fim ?? ""),
    );
}

export function estaAberto(s: Situacao): boolean {
  return s === "aberto" || s === "em_breve";
}

export function vagasSomadas(itens: ItemResumo[]): number {
  return itens.reduce((s, i) => s + i.concurso.cargos.reduce((t, c) => t + (c.vagas_total ?? 0), 0), 0);
}

/** Números do topo das páginas (só concursos abertos ou com inscrição em breve). */
export function numerosDestaque(itens: ItemResumo[]) {
  const abertos = itens.filter((i) => estaAberto(i.situacao));
  const salarios = abertos.flatMap((i) => [
    ...i.concurso.cargos.filter((c) => c.salario_tipo === "mensal" && c.salario != null).map((c) => c.salario!),
    ...(i.concurso.salario_max != null ? [i.concurso.salario_max] : []),
  ]);
  const maior = salarios.length ? Math.max(...salarios) : null;
  return [
    { rotulo: "Inscrições abertas", valor: String(abertos.length) },
    { rotulo: "Vagas nesses concursos", valor: vagasSomadas(abertos).toLocaleString("pt-BR") },
    ...(maior ? [{ rotulo: "Maior salário", valor: formatarMoeda(maior).replace(/,\d\d$/, "") }] : []),
  ];
}

export function areasDe(lista: Concurso[]): string[] {
  return [...new Set(lista.flatMap((c) => c.cargos.map((x) => x.area)))].sort();
}
