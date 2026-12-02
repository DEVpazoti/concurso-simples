import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconeAviso,
  IconeCalendario,
  IconeCapelo,
  IconeDinheiro,
  IconeDocumento,
  IconeExterno,
  IconePessoas,
  IconeRelogio,
} from "@/components/Icones";
import { Compartilhar } from "@/components/Compartilhar";
import { FiltroCargos } from "@/components/FiltroCargos";
import { SeloSituacao } from "@/components/SeloSituacao";
import { ESTADOS, slugCidade } from "@/lib/estados";
import { URL_SITE } from "@/lib/site";
import {
  ROTULO_ESCOLARIDADE,
  buscarConcurso,
  concursos,
  destaqueSalario,
  formatarData,
  formatarMoeda,
  formatarSalario,
  formatarVagas,
  frasePrazo,
  hojeISO,
  linkInscricao,
  nomeCargo,
  situacao,
  textoNiveis,
  totalVagas,
  type Cargo,
  type Concurso,
  type Situacao,
} from "@/lib/concursos";

export function generateStaticParams() {
  return concursos.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/concurso/[slug]">): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  const c = buscarConcurso(slug);
  if (!c) return {};
  const titulo = `${c.orgao}${c.numero_edital ? ` — Edital ${c.numero_edital}` : ""}`;
  return {
    title: titulo,
    description: c.resumo,
    alternates: { canonical: `/concurso/${c.slug}` },
    openGraph: { title: titulo, description: c.resumo, type: "article", locale: "pt_BR" },
  };
}

function faixaTaxa(c: Concurso): string {
  const taxas = [...new Set(c.cargos.map((x) => x.taxa_inscricao).filter((t): t is number => t != null))].sort((a, b) => a - b);
  if (!taxas.length && c.taxa_max != null) taxas.push(...new Set([c.taxa_min ?? c.taxa_max, c.taxa_max]));
  if (!taxas.length) return "Não informada";
  if (taxas.length === 1) return formatarMoeda(taxas[0]);
  return `${formatarMoeda(taxas[0])} a ${formatarMoeda(taxas[taxas.length - 1])}`;
}

function Fato({ icone, rotulo, valor }: { icone: React.ReactNode; rotulo: string; valor: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">{icone}</span>
      <div className="min-w-0">
        <dt className="text-xs text-zinc-500">{rotulo}</dt>
        <dd className="mt-0.5 font-semibold text-zinc-900">{valor}</dd>
      </div>
    </div>
  );
}

function BotaoInscricao({ c, sit }: { c: Concurso; sit: Situacao }) {
  const link = linkInscricao(c);
  if (!link) return null;
  const podeInscrever = sit === "aberto" || sit === "em_breve" || sit === "sem_data";
  if (link.direto) {
    return (
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-semibold transition ${
          podeInscrever
            ? "bg-emerald-700 text-white shadow-sm hover:bg-emerald-800"
            : "bg-white text-zinc-900 ring-1 ring-zinc-300 hover:bg-zinc-50"
        }`}
      >
        {sit === "aberto" ? "Fazer inscrição" : podeInscrever ? "Página da inscrição" : "Página do concurso na banca"}
        <IconeExterno className="size-4" />
      </a>
    );
  }
  return (
    <div className="space-y-1.5">
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-base font-semibold text-zinc-900 ring-1 ring-zinc-300 transition hover:bg-zinc-50"
      >
        Site da {c.banca ?? "banca"}
        <IconeExterno className="size-4" />
      </a>
      <p className="text-center text-xs text-zinc-500">Ainda não temos o link direto. No site, procure por “{c.municipio ?? c.orgao}”.</p>
    </div>
  );
}

function LinhaTempo({ c, hoje }: { c: Concurso; hoje: string }) {
  const marcos = [
    { data: c.inscricao_inicio, rotulo: "Abertura das inscrições" },
    { data: c.inscricao_fim, rotulo: "Fim das inscrições" },
    { data: c.data_prova, rotulo: "Prova objetiva" },
  ].filter((m): m is { data: string; rotulo: string } => Boolean(m.data));
  if (!marcos.length) return null;
  return (
    <ol className="relative space-y-4 border-l-2 border-zinc-200 pl-5">
      {marcos.map((m) => {
        const passou = m.data < hoje;
        return (
          <li key={m.rotulo} className="relative">
            <span
              className={`absolute top-1 -left-[27px] size-3 rounded-full ring-4 ring-white ${passou ? "bg-zinc-300" : "bg-emerald-600"}`}
              aria-hidden
            />
            <p className={`text-sm font-semibold ${passou ? "text-zinc-400" : "text-zinc-900"}`}>{formatarData(m.data)}</p>
            <p className={`text-sm ${passou ? "text-zinc-400" : "text-zinc-600"}`}>{m.rotulo}</p>
          </li>
        );
      })}
    </ol>
  );
}

function CartaoCargo({ cargo }: { cargo: Cargo }) {
  const cotas = [
    cargo.vagas_pcd ? `${cargo.vagas_pcd} PcD` : null,
    cargo.vagas_negros ? `${cargo.vagas_negros} pessoas negras` : null,
  ].filter(Boolean);
  return (
    <li className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-zinc-900">{nomeCargo(cargo)}</h3>
        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
          {ROTULO_ESCOLARIDADE[cargo.escolaridade]}
        </span>
      </div>
      {cargo.salario != null ? (
        <p className="mt-2 text-xl font-bold text-emerald-700">{formatarSalario(cargo)}</p>
      ) : (
        <p className="mt-2 text-sm text-zinc-500">Salário deste cargo: veja no edital</p>
      )}
      {cargo.salario_observacao && <p className="text-xs text-zinc-500">{cargo.salario_observacao}</p>}
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-zinc-700">
        <span className="flex items-center gap-1.5">
          <IconePessoas className="size-4 text-zinc-400" />
          {formatarVagas(cargo.vagas_total, cargo.cadastro_reserva)}
          {cotas.length > 0 && <span className="text-zinc-500">({cotas.join(", ")})</span>}
        </span>
        {cargo.carga_horaria_semanal && (
          <span className="flex items-center gap-1.5">
            <IconeRelogio className="size-4 text-zinc-400" />
            {cargo.carga_horaria_semanal}h por semana
          </span>
        )}
        {cargo.taxa_inscricao != null && (
          <span className="flex items-center gap-1.5">
            <IconeDinheiro className="size-4 text-zinc-400" />
            Taxa {formatarMoeda(cargo.taxa_inscricao)}
          </span>
        )}
      </div>
      {cargo.requisitos.length > 0 && (
        <div className="mt-4 rounded-xl bg-zinc-50 p-3 text-sm">
          <p className="font-medium text-zinc-900">O que precisa ter</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-zinc-700">
            {cargo.requisitos.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      {cargo.beneficios.length > 0 && (
        <p className="mt-3 text-sm text-zinc-700">
          <span className="font-medium text-zinc-900">Benefícios: </span>
          {cargo.beneficios.join(", ")}
        </p>
      )}
      {cargo.vagas_por_local.length > 0 && (
        <details className="group mt-3 text-sm">
          <summary className="cursor-pointer font-medium text-emerald-700 hover:text-emerald-900">
            Ver vagas por região ({cargo.vagas_por_local.length})
          </summary>
          <ul className="mt-2 divide-y divide-zinc-100">
            {cargo.vagas_por_local.map((l) => (
              <li key={l.local} className="py-2">
                <div className="flex justify-between gap-3">
                  <span className="font-medium">{l.local}</span>
                  <span className="shrink-0 text-zinc-700">{formatarVagas(l.vagas, l.cadastro_reserva)}</span>
                </div>
                <p className="text-xs text-zinc-500">{l.municipios.join(", ")}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}

export default async function PaginaConcurso({ params }: PageProps<"/concurso/[slug]">) {
  "use cache";
  cacheLife("hours");

  const { slug } = await params;
  const c = buscarConcurso(slug);
  if (!c) notFound();

  const hoje = hojeISO();
  const sit = situacao(c, hoje);
  const local = c.municipio ? `${c.municipio} - ${c.uf}` : c.esfera === "federal" ? "Federal" : `Estadual · ${c.uf}`;
  const estado = ESTADOS.find((e) => e.sigla === c.uf);
  const niveis = textoNiveis(c.cargos);
  const trilha = [
    { nome: "Início", href: "/" },
    ...(estado ? [{ nome: estado.nome, href: `/${estado.slug}` }] : []),
    ...(estado && c.municipio ? [{ nome: c.municipio, href: `/${estado.slug}/${slugCidade(c.municipio)}` }] : []),
    { nome: c.orgao, href: `/concurso/${c.slug}` },
  ];
  const dadosEstruturados = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trilha.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.nome,
      item: `${URL_SITE}${t.href === "/" ? "" : t.href}`,
    })),
  };
  const cartoes = c.cargos.map((cargo, i) => <CartaoCargo key={i} cargo={cargo} />);

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados).replace(/</g, "\\u003c") }}
      />
      <section className="bg-gradient-to-b from-emerald-800 to-emerald-700 text-white">
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-20">
          <nav aria-label="Você está em" className="flex flex-wrap items-center gap-1.5 text-sm text-emerald-100">
            {trilha.slice(0, -1).map((t, i) => (
              <span key={t.href} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden>›</span>}
                <Link href={t.href} className="hover:text-white hover:underline">
                  {t.nome}
                </Link>
              </span>
            ))}
          </nav>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <SeloSituacao situacao={sit} />
            <span className="text-sm font-medium text-emerald-50">{frasePrazo(c, hoje)}</span>
          </div>
          <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{c.orgao}</h1>
          <p className="mt-2 text-emerald-100">
            {[local, c.numero_edital && `Edital ${c.numero_edital}`, c.banca].filter(Boolean).join(" · ")}
          </p>
        </div>
      </section>

      <div className="mx-auto -mt-12 max-w-5xl px-4">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Fato icone={<IconeDinheiro />} rotulo="Salário" valor={destaqueSalario(c.cargos, c)} />
          <Fato
            icone={<IconePessoas />}
            rotulo="Vagas"
            valor={formatarVagas(totalVagas(c.cargos), c.cargos.some((x) => x.cadastro_reserva))}
          />
          <Fato icone={<IconeCapelo />} rotulo="Escolaridade" valor={niveis} />
          <Fato icone={<IconeDocumento />} rotulo="Taxa de inscrição" valor={faixaTaxa(c)} />
        </dl>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-10">
            <section>
              <h2 className="text-sm font-semibold tracking-wide text-emerald-700 uppercase">Resumo</h2>
              <p className="mt-2 text-lg leading-relaxed text-zinc-800">{c.resumo}</p>
              {c.aviso && (
                <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
                  <IconeAviso className="mt-0.5 size-4 shrink-0" />
                  {c.aviso}
                </p>
              )}
            </section>

            <section>
              <h2 className="text-xl font-bold">{c.cargos.length === 1 ? "Cargo" : `Cargos (${c.cargos.length})`}</h2>
              {c.cargos.length > 8 ? (
                <FiltroCargos
                  itens={c.cargos.map((x) => ({
                    texto: [nomeCargo(x), x.area, ...x.requisitos].join(" "),
                    escolaridade: x.escolaridade,
                  }))}
                >
                  {cartoes}
                </FiltroCargos>
              ) : (
                <ul className="mt-4 space-y-3">{cartoes}</ul>
              )}
            </section>

            {c.etapas.length > 0 && (
              <section>
                <h2 className="text-xl font-bold">Etapas</h2>
                <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                  {c.etapas.map((e, i) => (
                    <li key={e} className="flex items-center gap-3 rounded-xl bg-white p-3 text-sm ring-1 ring-zinc-200">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                        {i + 1}
                      </span>
                      {e}
                    </li>
                  ))}
                </ol>
                {c.local_prova && <p className="mt-3 text-sm text-zinc-600">Local da prova: {c.local_prova}</p>}
              </section>
            )}

            {c.provas.length > 0 && (
              <section>
                <h2 className="text-xl font-bold">O que cai na prova</h2>
                <div className="mt-4 space-y-3">
                  {c.provas.map((p, i) => (
                    <div key={i} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
                      <p className="font-semibold text-zinc-900">
                        {p.cargos.includes("todos") ? "Todos os cargos" : p.cargos.join(", ")}
                      </p>
                      <p className="mt-1 text-sm text-zinc-600">
                        {[
                          p.total_questoes && `${p.total_questoes} questões`,
                          p.duracao_horas && `${String(p.duracao_horas).replace(".", ",")}h de prova`,
                          p.nota_minima && `para passar: ${p.nota_minima}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <ul className="mt-3 divide-y divide-zinc-100">
                        {p.disciplinas.map((d) => (
                          <li key={d.nome} className="py-2.5">
                            <div className="flex justify-between gap-3 text-sm">
                              <span className="font-medium">{d.nome}</span>
                              {d.questoes != null && (
                                <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
                                  {d.questoes} questões
                                </span>
                              )}
                            </div>
                            {d.topicos.length > 0 && <p className="mt-1 text-xs text-zinc-500">{d.topicos.join(" · ")}</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {c.campos_ausentes.length > 0 && (
              <p className="text-sm text-zinc-500">
                O edital não informa: {c.campos_ausentes.map((x) => x.replaceAll("_", " ")).join(", ")}.
              </p>
            )}
          </div>

          <aside className="order-first lg:sticky lg:top-6 lg:order-none lg:self-start">
            <div className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
              <BotaoInscricao c={c} sit={sit} />
              {c.edital_url && (
                <a
                  href={c.edital_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
                >
                  <IconeDocumento className="size-4" />
                  Ler o edital completo
                </a>
              )}
              <div className="border-t border-zinc-100 pt-5">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <IconeCalendario className="size-4 text-emerald-700" />
                  Datas importantes
                </h2>
                <LinhaTempo c={c} hoje={hoje} />
                {c.validade_anos && (
                  <p className="mt-4 text-xs text-zinc-500">
                    Validade do concurso: {c.validade_anos} {c.validade_anos === 1 ? "ano" : "anos"}
                  </p>
                )}
              </div>
              {c.isencao_prazo && (
                <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                  <p className="font-semibold">Isenção ou desconto da taxa</p>
                  <p className="mt-1">{c.isencao_prazo}</p>
                </div>
              )}
              <div className="border-t border-zinc-100 pt-5">
                <p className="mb-2 text-sm font-semibold text-zinc-900">Conhece alguém que vai prestar?</p>
                <Compartilhar
                  titulo={`${c.orgao}: ${destaqueSalario(c.cargos, c)} · ${formatarVagas(totalVagas(c.cargos), c.cargos.some((x) => x.cadastro_reserva))}`}
                  caminho={`/concurso/${c.slug}`}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
