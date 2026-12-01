"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { normalizarTexto } from "@/lib/concursos";
import { IconeLocal, IconeSeta } from "./Icones";

export interface OpcaoCidade {
  /** "Barueri - SP" */
  rotulo: string;
  href: string;
}

/** Busca de cidade da página inicial: escolhe a cidade e vai para a página dela. */
export function BuscaCidade({ opcoes }: { opcoes: OpcaoCidade[] }) {
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState(false);

  function ir(valor: string) {
    const alvo = normalizarTexto(valor);
    if (!alvo) return;
    const exata = opcoes.find((o) => normalizarTexto(o.rotulo) === alvo);
    // Aceita só o nome da cidade, sem a UF, quando não há ambiguidade
    const semUf = opcoes.filter((o) => normalizarTexto(o.rotulo.replace(/ - [A-Z]{2}$/, "")) === alvo);
    const escolhida = exata ?? (semUf.length === 1 ? semUf[0] : undefined);
    if (escolhida) router.push(escolhida.href);
    else setErro(true);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        ir(texto);
      }}
      className="w-full"
    >
      <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-zinc-200/70 focus-within:ring-2 focus-within:ring-emerald-500">
        <IconeLocal className="ml-2 size-5 shrink-0 text-emerald-700" />
        <label htmlFor="busca-cidade" className="sr-only">
          Sua cidade
        </label>
        <input
          id="busca-cidade"
          list="todas-cidades"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setErro(false);
            // Ao escolher uma sugestão da lista, já navega
            if (opcoes.some((o) => o.rotulo === e.target.value)) ir(e.target.value);
          }}
          placeholder="Digite sua cidade"
          className="min-w-0 flex-1 bg-transparent py-2 text-lg text-zinc-900 outline-none placeholder:text-zinc-400"
        />
        <datalist id="todas-cidades">
          {opcoes.map((o) => (
            <option key={o.href} value={o.rotulo} />
          ))}
        </datalist>
        <button
          type="submit"
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Buscar <IconeSeta className="size-4" />
        </button>
      </div>
      {erro && (
        <p className="mt-2 text-sm text-amber-100">
          Não achamos essa cidade em SP, RJ ou MG. Escolha uma das sugestões da lista.
        </p>
      )}
    </form>
  );
}
