import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hero } from "@/components/Hero";
import { ListaConcursos } from "@/components/ListaConcursos";
import { areasDe, concursosDoEstado, hojeISO, montarItens, numerosDestaque } from "@/lib/concursos";
import { ESTADOS, buscarEstado, municipiosDe, slugCidade } from "@/lib/estados";

export function generateStaticParams() {
  return ESTADOS.map((e) => ({ uf: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[uf]">): Promise<Metadata> {
  "use cache";
  const { uf } = await params;
  const estado = buscarEstado(uf);
  if (!estado) return {};
  return {
    title: `Concursos abertos ${estado.preposicao} (${estado.sigla})`,
    description: `Concursos públicos abertos e previstos ${estado.preposicao}: salário, vagas, escolaridade e prazo de inscrição, explicados de forma simples.`,
  };
}

export default async function PaginaEstado({ params }: PageProps<"/[uf]">) {
  "use cache";
  cacheLife("hours");

  const { uf } = await params;
  const estado = buscarEstado(uf);
  if (!estado) notFound();

  const lista = concursosDoEstado(estado.sigla);
  const itens = montarItens(lista, hojeISO());
  const cidadesComConcurso = [...new Set(lista.map((c) => c.municipio).filter((m): m is string => Boolean(m)))].sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );

  return (
    <>
      <Hero
        titulo={`Concursos públicos ${estado.preposicao}`}
        subtitulo="Digite sua cidade e veja o que está aberto, quanto paga e até quando dá para se inscrever."
        numeros={numerosDestaque(itens)}
        antes={
          <Link href="/" className="mb-4 inline-block text-sm text-emerald-100 hover:text-white">
            ← Todos os estados
          </Link>
        }
      />
      <div className="mx-auto max-w-5xl px-4">
        <ListaConcursos
          itens={itens}
          cidades={municipiosDe(estado.sigla)}
          areas={areasDe(lista)}
          nomeEstado={estado.preposicao}
        />
        {cidadesComConcurso.length > 0 && (
          <section className="mt-14">
            <h2 className="text-lg font-bold">Concursos por cidade</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {cidadesComConcurso.map((m) => (
                <li key={m}>
                  <Link
                    href={`/${estado.slug}/${slugCidade(m)}`}
                    className="inline-block rounded-full bg-white px-3 py-1.5 text-sm text-zinc-700 ring-1 ring-zinc-200 hover:text-emerald-800 hover:ring-emerald-300"
                  >
                    {m}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
