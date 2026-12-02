import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { concursos, totalVagas } from "@/lib/concursos";
import { NOME_SITE, URL_REPOSITORIO } from "@/lib/site";

export const metadata: Metadata = {
  title: "Como funciona",
  description: `De onde vêm os dados do ${NOME_SITE}, como conferimos cada concurso e o que significa "resumo preliminar".`,
  alternates: { canonical: "/sobre" },
};

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
      <h2 className="text-lg font-bold text-zinc-900">{titulo}</h2>
      <div className="mt-2 space-y-3 leading-relaxed text-zinc-700">{children}</div>
    </section>
  );
}

export default async function Sobre() {
  "use cache";
  cacheLife("hours");

  const conferidos = concursos.filter((c) => c.conferido);
  const vagas = conferidos.reduce((s, c) => s + (totalVagas(c.cargos) ?? 0), 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Como o {NOME_SITE} funciona</h1>
        <p className="mt-3 text-lg text-zinc-600">
          Edital de concurso é longo e difícil de ler. A gente lê por você e mostra o que importa: quanto paga, quantas
          vagas, o que precisa ter e até quando dá para se inscrever.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          [concursos.length.toLocaleString("pt-BR"), "concursos no site"],
          [conferidos.length.toLocaleString("pt-BR"), "conferidos no edital"],
          [vagas.toLocaleString("pt-BR"), "vagas conferidas"],
        ].map(([n, r]) => (
          <div key={r} className="rounded-2xl bg-emerald-700 p-5 text-white">
            <p className="text-3xl font-black">{n}</p>
            <p className="text-sm text-emerald-100">{r}</p>
          </div>
        ))}
      </div>

      <Bloco titulo="De onde vêm os dados">
        <p>
          Do edital oficial de cada concurso, publicado pela prefeitura, câmara, órgão ou banca organizadora. Editais são
          documentos públicos: qualquer pessoa pode ler. O link do edital fica em cada página, no botão “Ler o edital
          completo”.
        </p>
        <p>A lista de cidades é a oficial do IBGE.</p>
      </Bloco>

      <Bloco titulo="“Conferido” e “resumo preliminar”">
        <p>
          <strong>Conferido</strong>: lemos o edital e copiamos cargo por cargo o salário, as vagas, a jornada, a taxa e
          os requisitos.
        </p>
        <p>
          <strong>Resumo preliminar</strong>: o concurso foi anunciado, mas ainda não conferimos tudo no edital. As
          informações principais estão lá, mas podem faltar detalhes. Esses concursos têm um aviso amarelo.
        </p>
      </Bloco>

      <Bloco titulo="Sempre confira o edital">
        <p>
          Fazemos o possível para não errar, mas quem vale é o edital. Prefeituras e bancas publicam retificações
          (mudanças) depois da abertura. Antes de pagar a inscrição, leia o edital e as retificações no site da banca.
        </p>
        <p>
          Não somos a banca nem o órgão do concurso. Não fazemos inscrições e não cobramos nada por elas: o botão de
          inscrição leva direto ao site oficial.
        </p>
      </Bloco>

      <Bloco titulo="Achou um erro?">
        <p>
          Avise que a gente corrige.{" "}
          <a href={`${URL_REPOSITORIO}/issues`} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline">
            Abra um aviso aqui
          </a>{" "}
          dizendo o concurso e o que está diferente do edital.
        </p>
      </Bloco>

      <p className="text-sm text-zinc-500">
        Veja também a <Link href="/privacidade" className="underline">política de privacidade</Link>.
      </p>
    </div>
  );
}
