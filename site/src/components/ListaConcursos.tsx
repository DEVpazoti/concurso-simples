"use client";

import { useMemo, useState } from "react";
import { ROTULO_ESCOLARIDADE, capitalizar, relacaoComCidade, type Escolaridade, type ItemResumo } from "@/lib/concursos";
import { CardConcurso } from "./CardConcurso";
import { IconeBusca, IconeLocal } from "./Icones";

export type ItemLista = ItemResumo;

type FiltroSituacao = "todos" | "abertos" | "encerrados";

const ESCOLARIDADES: Escolaridade[] = ["fundamental", "medio", "tecnico", "superior"];

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition ${
        ativo
          ? "bg-emerald-700 text-white shadow-sm"
          : "bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 hover:ring-zinc-300"
      }`}
    >
      {children}
    </button>
  );
}

export function ListaConcursos({
  itens,
  cidades,
  areas,
  nomeEstado,
  cidadeInicial = "",
}: {
  itens: ItemLista[];
  /** Municípios do estado (lista do IBGE), para sugerir na busca */
  cidades: string[];
  areas: string[];
  /** "em São Paulo", "no Rio de Janeiro"... */
  nomeEstado: string;
  cidadeInicial?: string;
}) {
  const [cidade, setCidade] = useState(cidadeInicial);
  const [filtroSituacao, setFiltroSituacao] = useState<FiltroSituacao>("todos");
  const [escolaridades, setEscolaridades] = useState<Escolaridade[]>([]);
  const [area, setArea] = useState("");

  const alternarEscolaridade = (e: Escolaridade) =>
    setEscolaridades((atual) => (atual.includes(e) ? atual.filter((x) => x !== e) : [...atual, e]));

  const resultado = useMemo(() => {
    return itens
      .map((item) => {
        const relacao = cidade.trim() ? relacaoComCidade(item.concurso, cidade) : null;
        const cargos = item.concurso.cargos.filter(
          (c) => (!escolaridades.length || escolaridades.includes(c.escolaridade)) && (!area || c.area === area),
        );
        return { ...item, relacao, cargos };
      })
      .filter((item) => {
        if (cidade.trim() && !item.relacao) return false;
        if (!item.cargos.length) return false;
        const aberto = item.situacao === "aberto" || item.situacao === "em_breve";
        if (filtroSituacao === "abertos" && !aberto) return false;
        if (filtroSituacao === "encerrados" && aberto) return false;
        return true;
      });
  }, [itens, cidade, escolaridades, area, filtroSituacao]);

  const temOutroFiltro = Boolean(escolaridades.length || area || filtroSituacao !== "todos");
  const temFiltro = Boolean(cidade || escolaridades.length || area || filtroSituacao !== "todos");
  const limpar = () => {
    setCidade("");
    setEscolaridades([]);
    setArea("");
    setFiltroSituacao("todos");
  };

  return (
    <div className="space-y-6">
      {/* Busca por cidade: o coração do site */}
      <div className="-mt-10 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-zinc-200/70 sm:-mt-12">
        <label className="flex items-center gap-3 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-emerald-600">
          <IconeLocal className="size-5 shrink-0 text-emerald-700" />
          <span className="sr-only">Sua cidade</span>
          <input
            list="cidades"
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            placeholder="Digite sua cidade (ex: Barueri, Campinas...)"
            className="w-full bg-transparent py-2 text-lg text-zinc-900 outline-none placeholder:text-zinc-400"
          />
          <datalist id="cidades">
            {cidades.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {cidade ? (
            <button type="button" onClick={() => setCidade("")} className="shrink-0 text-sm text-zinc-500 hover:text-zinc-900">
              Limpar
            </button>
          ) : (
            <IconeBusca className="size-5 shrink-0 text-zinc-400" />
          )}
        </label>
      </div>
      <p className="-mt-3 px-1 text-xs text-zinc-500">
        Concursos estaduais aparecem quando têm vaga na região da sua cidade, mesmo com sede em outro lugar.
      </p>

      {/* Filtros */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
          <Chip ativo={filtroSituacao === "todos"} onClick={() => setFiltroSituacao("todos")}>Todos</Chip>
          <Chip ativo={filtroSituacao === "abertos"} onClick={() => setFiltroSituacao("abertos")}>Abertos e em breve</Chip>
          <Chip ativo={filtroSituacao === "encerrados"} onClick={() => setFiltroSituacao("encerrados")}>Encerrados</Chip>
          <span className="mx-1 w-px shrink-0 bg-zinc-200" aria-hidden />
          {ESCOLARIDADES.map((e) => (
            <Chip key={e} ativo={escolaridades.includes(e)} onClick={() => alternarEscolaridade(e)}>
              {ROTULO_ESCOLARIDADE[e]}
            </Chip>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-zinc-600">Área</span>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="">Todas</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {capitalizar(a)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-baseline justify-between border-b border-zinc-200 pb-3">
        <p className="text-sm font-medium text-zinc-700">
          {resultado.length === 1 ? "1 concurso" : `${resultado.length} concursos`}
          {cidade.trim() ? ` para quem mora em ${cidade.trim()}` : ` ${nomeEstado}`}
        </p>
        {temFiltro && (
          <button type="button" className="text-sm font-medium text-emerald-700 hover:text-emerald-900" onClick={limpar}>
            Limpar filtros
          </button>
        )}
      </div>

      {resultado.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <p className="font-medium text-zinc-900">
            {cidade.trim() && !temOutroFiltro
              ? `Nenhum concurso para quem mora em ${cidade.trim()} no momento.`
              : "Nenhum concurso com esses filtros por enquanto."}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            {cidade.trim() && !temOutroFiltro
              ? "Novos editais entram no site todos os dias. Tente uma cidade vizinha."
              : "Tente outra cidade ou tire algum filtro."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {resultado.map(({ relacao, cargos, ...item }) => (
            <li key={item.concurso.slug}>
              <CardConcurso item={item} cargos={cargos} relacao={relacao} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
