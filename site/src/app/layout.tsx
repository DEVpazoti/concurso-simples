import type { Metadata } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import { ESTADOS } from "@/lib/estados";
import { NOME_SITE, URL_SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE),
  title: { default: `${NOME_SITE}: concursos públicos abertos em SP, RJ e MG`, template: `%s | ${NOME_SITE}` },
  description:
    "Concursos públicos abertos e previstos em São Paulo, Rio de Janeiro e Minas Gerais: salário, vagas, escolaridade e datas, explicados de forma simples. Grátis.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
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
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:justify-between">
            <span className="font-semibold text-zinc-700">{NOME_SITE} · grátis, sempre</span>
            <span>Dados extraídos dos editais oficiais. Sempre confira o edital antes de se inscrever.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
