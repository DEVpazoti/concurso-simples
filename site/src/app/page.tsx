import { cacheLife } from "next/cache";
import Link from "next/link";
import { BuscaCidade, type OpcaoCidade } from "@/components/BuscaCidade";
import { CardConcurso } from "@/components/CardConcurso";
import { IconeSeta } from "@/components/Icones";
import {
  concursos,
  concursosDoEstado,
  estaAberto,
  hojeISO,
  montarItens,
  numerosDestaque,
  vagasSomadas,
  type ItemResumo,
} from "@/lib/concursos";
import { ESTADOS, municipiosDe, slugCidade } from "@/lib/estados";

const VANTAGENS = [
  ["Tudo num lugar só", "Concursos de prefeituras, câmaras, estado e órgãos federais da sua região."],
  ["Explicado de forma simples", "Salário, vagas, requisitos e datas sem juridiquês. O edital completo fica a um clique."],
  ["Vagas da sua região", "Concursos estaduais aparecem na sua cidade quando têm vaga para ela."],
];

export default async function Home() {
  // A situação (aberto/encerrado) depende da data de hoje: a página é refeita a cada hora.
  "use cache";
  cacheLife("hours");

  const hoje = hojeISO();
  const opcoes: OpcaoCidade[] = ESTADOS.flatMap((e) =>
    municipiosDe(e.sigla).map((m) => ({ rotulo: `${m} - ${e.sigla}`, href: `/${e.slug}/${slugCidade(m)}` })),
  );
  const resumoEstados = ESTADOS.map((e) => {
    const abertos = montarItens(concursosDoEstado(e.sigla), hoje).filter((i) => estaAberto(i.situacao));
    return { ...e, abertos: abertos.length, vagas: vagasSomadas(abertos) };
  });
  const todos = montarItens(concursos, hoje);
  const abertos = todos.filter((i) => i.situacao === "aberto");
  const ultimosDias = abertos.filter((i) => i.diasRestantes != null && i.diasRestantes <= 7).slice(0, 4);
  const jaMostrados = new Set(ultimosDias.map((i) => i.concurso.slug));
  const maiorSalario = (i: ItemResumo) =>
    Math.max(0, i.concurso.salario_max ?? 0, ...i.concurso.cargos.filter((c) => c.salario_tipo === "mensal").map((c) => c.salario ?? 0));
  const melhoresSalarios = abertos
    .filter((i) => !jaMostrados.has(i.concurso.slug))
    .sort((a, b) => maiorSalario(b) - maiorSalario(a))
    .slice(0, 4);
  const numeros = numerosDestaque(todos);

  return (
    <>
      <section className="bg-gradient-to-b from-emerald-800 to-emerald-700 text-white">
        <div className="mx-auto max-w-5xl px-4 pt-10 pb-16 sm:pt-16 sm:pb-20">
          <h1 className="max-w-3xl text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
            Concursos públicos abertos perto de você, sem complicação.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-emerald-50/90">
            Digite sua cidade e veja o que está aberto, quanto paga e até quando dá para se inscrever. Grátis.
          </p>
          <div className="mt-8 max-w-2xl">
            <BuscaCidade opcoes={opcoes} />
          </div>
          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {numeros.map((n) => (
              <div key={n.rotulo}>
                <dt className="text-sm text-emerald-100/80">{n.rotulo}</dt>
                <dd className="text-2xl font-bold tracking-tight">{n.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-14 px-4 pt-10">
        <section>
          <h2 className="text-xl font-bold">Escolha seu estado</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resumoEstados.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/${e.slug}`}
                  className="group flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-emerald-700 text-sm font-black text-white">
                    {e.sigla}
                  </span>
                  <span className="mt-3 text-lg font-semibold text-zinc-900 group-hover:text-emerald-800">{e.nome}</span>
                  <span className="mt-1 text-sm text-zinc-600">
                    {e.abertos === 0
                      ? "Nenhum concurso aberto agora"
                      : `${e.abertos} ${e.abertos === 1 ? "concurso aberto" : "concursos abertos"} · ${e.vagas.toLocaleString("pt-BR")} vagas`}
                  </span>
                  <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-emerald-700">
                    Ver concursos <IconeSeta className="size-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Vitrine
          titulo="Últimos dias para se inscrever"
          subtitulo="Inscrições que terminam nos próximos 7 dias."
          itens={ultimosDias}
          destaque
        />
        <Vitrine
          titulo="Os maiores salários com inscrição aberta"
          subtitulo="Para quem quer mirar alto. O valor é o do cargo que paga mais em cada concurso."
          itens={melhoresSalarios}
        />

        <section className="grid gap-6 rounded-2xl bg-white p-6 ring-1 ring-zinc-200 sm:grid-cols-3">
          {VANTAGENS.map(([t, d]) => (
            <div key={t}>
              <h3 className="font-semibold text-zinc-900">{t}</h3>
              <p className="mt-1 text-sm text-zinc-600">{d}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

function Vitrine({
  titulo,
  subtitulo,
  itens,
  destaque = false,
}: {
  titulo: string;
  subtitulo: string;
  itens: ItemResumo[];
  destaque?: boolean;
}) {
  if (!itens.length) return null;
  return (
    <section>
      <div className="flex items-center gap-2">
        {destaque && <span className="size-2.5 animate-pulse rounded-full bg-amber-500" aria-hidden />}
        <h2 className="text-xl font-bold">{titulo}</h2>
      </div>
      <p className="mt-1 text-sm text-zinc-600">{subtitulo}</p>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {itens.map((item) => (
          <li key={item.concurso.slug}>
            <CardConcurso item={item} mostrarUf />
          </li>
        ))}
      </ul>
    </section>
  );
}
