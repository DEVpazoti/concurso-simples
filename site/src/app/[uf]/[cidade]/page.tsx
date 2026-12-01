import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hero } from "@/components/Hero";
import { ListaConcursos } from "@/components/ListaConcursos";
import { areasDe, concursosDoEstado, hojeISO, montarItens, numerosDestaque, relacaoComCidade } from "@/lib/concursos";
import { ESTADOS, buscarEstado, cidadePorSlug, municipiosDe, slugCidade } from "@/lib/estados";

// No build, gera só as cidades citadas em algum concurso (sede ou região de vaga).
// As outras 1.500+ cidades são geradas no primeiro acesso e depois ficam em cache.
export function generateStaticParams() {
  return ESTADOS.flatMap((e) => {
    const lista = concursosDoEstado(e.sigla).filter((c) => c.esfera !== "federal");
    return municipiosDe(e.sigla)
      .filter((m) => lista.some((c) => {
        const r = relacaoComCidade(c, m);
        return r?.tipo === "sede" || r?.tipo === "regiao";
      }))
      .map((m) => ({ uf: e.slug, cidade: slugCidade(m) }));
  });
}

async function resolver(params: PageProps<"/[uf]/[cidade]">["params"]) {
  const { uf, cidade } = await params;
  const estado = buscarEstado(uf);
  const nome = estado ? cidadePorSlug(estado.sigla, cidade) : undefined;
  return estado && nome ? { estado, nome } : null;
}

export async function generateMetadata({ params }: PageProps<"/[uf]/[cidade]">): Promise<Metadata> {
  "use cache";
  const r = await resolver(params);
  if (!r) return {};
  return {
    title: `Concursos abertos em ${r.nome} - ${r.estado.sigla}`,
    description: `Concursos públicos para quem mora em ${r.nome} (${r.estado.sigla}): prefeitura, câmara, estado e federais com vaga na região. Salário, vagas e prazos.`,
  };
}

export default async function PaginaCidade({ params }: PageProps<"/[uf]/[cidade]">) {
  "use cache";
  cacheLife("hours");

  const r = await resolver(params);
  if (!r) notFound();
  const { estado, nome } = r;

  const lista = concursosDoEstado(estado.sigla);
  const itens = montarItens(lista, hojeISO());
  const daCidade = itens.filter((i) => relacaoComCidade(i.concurso, nome));

  return (
    <>
      <Hero
        titulo={`Concursos em ${nome}`}
        subtitulo={`Prefeitura, câmara e concursos estaduais e federais com vaga para quem mora em ${nome} - ${estado.sigla}.`}
        numeros={numerosDestaque(daCidade)}
        antes={
          <nav className="mb-4 text-sm text-emerald-100">
            <Link href="/" className="hover:text-white">
              Início
            </Link>
            {" / "}
            <Link href={`/${estado.slug}`} className="hover:text-white">
              {estado.nome}
            </Link>
          </nav>
        }
      />
      <div className="mx-auto max-w-5xl px-4">
        <ListaConcursos
          itens={itens}
          cidades={municipiosDe(estado.sigla)}
          areas={areasDe(lista)}
          nomeEstado={estado.preposicao}
          cidadeInicial={nome}
        />
      </div>
    </>
  );
}
