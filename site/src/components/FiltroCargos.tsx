"use client";

import { Children, useMemo, useState, type ReactNode } from "react";
import { IconeBusca } from "@/components/Icones";

// Os cartões vêm prontos do servidor (children, na mesma ordem de `itens`); aqui só escolhemos quais mostrar.
const ROTULOS: Record<string, string> = {
  fundamental: "Fundamental",
  medio: "Médio",
  tecnico: "Técnico",
  superior: "Superior",
};

function normalizar(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function FiltroCargos({
  itens,
  children,
}: {
  itens: { texto: string; escolaridade: string }[];
  children: ReactNode;
}) {
  const cartoes = Children.toArray(children);
  const [busca, setBusca] = useState("");
  const [nivel, setNivel] = useState<string | null>(null);
  const niveis = useMemo(
    () => Object.keys(ROTULOS).filter((n) => itens.some((i) => i.escolaridade === n)),
    [itens],
  );

  const termo = normalizar(busca.trim());
  const visiveis = itens
    .map((item, i) => ({ item, i }))
    .filter(({ item }) => (!nivel || item.escolaridade === nivel) && (!termo || normalizar(item.texto).includes(termo)));

  return (
    <div className="mt-4 space-y-3">
      <div className="space-y-3 rounded-2xl bg-white p-3 ring-1 ring-zinc-200">
        <label className="flex items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-emerald-600">
          <IconeBusca className="size-4 text-zinc-400" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Procurar cargo (ex: professor, enfermeiro)"
            className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
          />
        </label>
        {niveis.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {[null, ...niveis].map((n) => (
              <button
                key={n ?? "todos"}
                type="button"
                onClick={() => setNivel(n)}
                aria-pressed={nivel === n}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  nivel === n ? "bg-emerald-700 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                {n ? ROTULOS[n] : "Todos"}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="text-sm text-zinc-500" aria-live="polite">
        {visiveis.length === itens.length
          ? `${itens.length} cargos`
          : `${visiveis.length} de ${itens.length} cargos`}
      </p>
      <ul className="space-y-3">{visiveis.map(({ i }) => cartoes[i])}</ul>
      {visiveis.length === 0 && (
        <p className="rounded-2xl bg-white p-5 text-center text-sm text-zinc-600 ring-1 ring-zinc-200">
          Nenhum cargo com esse nome.{" "}
          <button type="button" className="font-semibold text-emerald-700" onClick={() => { setBusca(""); setNivel(null); }}>
            Limpar filtro
          </button>
        </p>
      )}
    </div>
  );
}
