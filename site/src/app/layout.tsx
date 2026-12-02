import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import { ESTADOS } from "@/lib/estados";
import { NOME_SITE, URL_SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE),
  title: { default: `${NOME_SITE}: concursos públicos abertos em SP, RJ, MG e ES`, template: `%s | ${NOME_SITE}` },
  description:
    "Concursos públicos abertos e previstos em São Paulo, Rio de Janeiro, Minas Gerais e Espírito Santo: salário, vagas, escolaridade e datas, explicados de forma simples. Grátis.",
  openGraph: { siteName: NOME_SITE, locale: "pt_BR", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#065f46" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-emerald-800"
        >
          Pular para o conteúdo
        </a>
        <header className="bg-emerald-800 text-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span className="grid size-8 place-items-center rounded-lg bg-white text-emerald-800">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden>
                  <path d="m5 12 5 5L20 7" />
                </svg>
              </span>
              {NOME_SITE}
            </Link>
            <nav className="flex items-center gap-1" aria-label="Estados">
              {ESTADOS.map((e) => (
                <Link
                  key={e.slug}
                  href={`/${e.slug}`}
                  className="rounded-full px-3 py-1 text-sm font-semibold text-emerald-50 hover:bg-white/10"
                >
                  {e.sigla}
                </Link>
              ))}
              <Link
                href="/sobre"
                className="ml-1 hidden rounded-full px-3 py-1 text-sm font-medium text-emerald-100 hover:bg-white/10 sm:block"
              >
                Como funciona
              </Link>
            </nav>
          </div>
        </header>
        <main id="conteudo" className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-zinc-200 bg-white">
          <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 text-sm text-zinc-500 sm:grid-cols-[1fr_auto]">
            <div className="space-y-1">
              <p className="font-semibold text-zinc-700">{NOME_SITE} · grátis, sempre</p>
              <p>Dados extraídos dos editais oficiais. Sempre confira o edital antes de se inscrever.</p>
              <p>Não somos banca nem órgão público: a inscrição é feita no site oficial.</p>
            </div>
            <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-2 sm:flex-col sm:text-right">
              {ESTADOS.map((e) => (
                <Link key={e.slug} href={`/${e.slug}`} className="hover:text-zinc-800">
                  Concursos {e.preposicao}
                </Link>
              ))}
              <Link href="/sobre" className="hover:text-zinc-800">Como funciona</Link>
              <Link href="/privacidade" className="hover:text-zinc-800">Privacidade</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
