import type { MetadataRoute } from "next";
import { concursos } from "@/lib/concursos";
import { ESTADOS, municipiosDe, slugCidade } from "@/lib/estados";
import { URL_SITE } from "@/lib/site";

// Todas as páginas que o Google deve conhecer: estados, todas as cidades e cada concurso.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: URL_SITE, changeFrequency: "daily", priority: 1 },
    ...ESTADOS.map((e) => ({ url: `${URL_SITE}/${e.slug}`, changeFrequency: "daily" as const, priority: 0.9 })),
    { url: `${URL_SITE}/sobre`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${URL_SITE}/privacidade`, changeFrequency: "yearly", priority: 0.1 },
    ...concursos.map((c) => ({ url: `${URL_SITE}/concurso/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...ESTADOS.flatMap((e) =>
      municipiosDe(e.sigla).map((m) => ({
        url: `${URL_SITE}/${e.slug}/${slugCidade(m)}`,
        changeFrequency: "daily" as const,
        priority: 0.6,
      })),
    ),
  ];
}
