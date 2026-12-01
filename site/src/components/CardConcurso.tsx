import Link from "next/link";
import {
  destaqueSalario,
  formatarVagas,
  nomeCargo,
  relacaoComCidade,
  textoNiveis,
  totalVagas,
  type Cargo,
  type ItemResumo,
} from "@/lib/concursos";
import { IconeCalendario, IconeCapelo, IconeLocal, IconePessoas, IconeSeta } from "./Icones";
import { SeloSituacao } from "./SeloSituacao";

/** Separa "R$ 9.856,95/mês" em valor grande + unidade pequena. */
function Salario({ texto }: { texto: string }) {
  const m = texto.match(/^(até )?(R\$\s?[\d.,]+)(.*)$/);
  if (!m) return <span className="text-base font-semibold text-zinc-500">{texto}</span>;
  return (
    <span className="flex items-baseline gap-1">
      {m[1] && <span className="text-sm text-zinc-500">{m[1]}</span>}
      <span className="text-2xl font-bold tracking-tight text-emerald-700">{m[2]}</span>
      <span className="text-sm text-zinc-500">{m[3].replace(/^\//, "/ ").trim()}</span>
    </span>
  );
}

export function CardConcurso({
  item,
  cargos = item.concurso.cargos,
  relacao = null,
  mostrarUf = false,
}: {
  item: ItemResumo;
  /** Cargos que passaram nos filtros (padrão: todos) */
  cargos?: Cargo[];
  relacao?: ReturnType<typeof relacaoComCidade>;
  /** Mostra a sigla do estado ao lado da cidade (útil em listas com vários estados) */
  mostrarUf?: boolean;
}) {
  const { concurso: c, situacao, prazo, diasRestantes } = item;
  const filtrado = cargos.length !== c.cargos.length;
  const encerrado = situacao === "encerrado" || situacao === "aguardando_prova";
  const urgente = diasRestantes != null && diasRestantes <= 7;
  const niveis = textoNiveis(cargos);
  const local = c.municipio
    ? `${c.municipio}${mostrarUf ? ` - ${c.uf}` : ""}`
    : c.esfera === "federal"
      ? "Federal"
      : `Estadual · ${c.uf}`;

  return (
    <Link
      href={`/concurso/${c.slug}`}
      className={`group flex h-full flex-col rounded-2xl bg-white p-5 ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-zinc-300 ${
        encerrado ? "opacity-75 hover:opacity-100" : "shadow-sm"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <SeloSituacao situacao={situacao} />
        {urgente && (
          <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-800">
            {diasRestantes === 0 ? "Último dia!" : diasRestantes === 1 ? "Termina amanhã" : `Últimos ${diasRestantes} dias`}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-lg leading-snug font-semibold text-zinc-900 group-hover:text-emerald-800">{c.orgao}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
        <IconeLocal className="size-3.5" />
        {local}
        {c.banca ? <span className="text-zinc-400">· {c.banca}</span> : null}
      </p>

      <p className="mt-3 line-clamp-2 text-sm text-zinc-700">
        {cargos.slice(0, 3).map(nomeCargo).join(", ")}
        {cargos.length > 3 ? <span className="text-zinc-500"> e mais {cargos.length - 3}</span> : ""}
      </p>

      {relacao?.tipo === "regiao" && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          Vaga para sua região: <strong>{relacao.local.local}</strong> ·{" "}
          {formatarVagas(relacao.local.vagas, relacao.local.cadastro_reserva)}
        </p>
      )}
      {relacao?.tipo === "estado" && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Concurso estadual: vale para todo o estado.</p>
      )}
      {relacao?.tipo === "nacional" && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Concurso federal: vale para todo o Brasil.</p>
      )}
      {c.conferido
        ? c.aviso && <p className="mt-3 text-xs text-amber-800">{c.aviso}</p>
        : <p className="mt-3 text-xs text-zinc-500">Resumo preliminar · confira no edital</p>}

      <div className="mt-auto pt-4">
        <Salario texto={destaqueSalario(cargos, filtrado ? undefined : c)} />
        <ul className="mt-3 grid gap-1.5 text-sm text-zinc-600">
          <li className="flex items-center gap-2">
            <IconePessoas className="size-4 text-zinc-400" />
            {formatarVagas(totalVagas(cargos), cargos.some((x) => x.cadastro_reserva))}
            {filtrado && <span className="text-xs text-zinc-400">(com seus filtros)</span>}
          </li>
          <li className="flex items-center gap-2">
            <IconeCapelo className="size-4 text-zinc-400" />
            Nível {niveis.toLowerCase()}
          </li>
          <li className={`flex items-center gap-2 ${urgente ? "font-medium text-orange-800" : ""}`}>
            <IconeCalendario className={`size-4 ${urgente ? "text-orange-600" : "text-zinc-400"}`} />
            {prazo}
          </li>
        </ul>
        <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-emerald-700">
          Ver detalhes
          <IconeSeta className="size-4 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
