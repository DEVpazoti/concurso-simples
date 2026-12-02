import municipios from "@/data/municipios.json";
import { normalizarTexto } from "./concursos";

export interface Estado {
  sigla: "SP" | "RJ" | "MG" | "ES";
  slug: string;
  nome: string;
  /** "em São Paulo", "no Rio de Janeiro", "em Minas Gerais" */
  preposicao: string;
}

export const ESTADOS: Estado[] = [
  { sigla: "SP", slug: "sp", nome: "São Paulo", preposicao: "em São Paulo" },
  { sigla: "RJ", slug: "rj", nome: "Rio de Janeiro", preposicao: "no Rio de Janeiro" },
  { sigla: "MG", slug: "mg", nome: "Minas Gerais", preposicao: "em Minas Gerais" },
  { sigla: "ES", slug: "es", nome: "Espírito Santo", preposicao: "no Espírito Santo" },
];

export function buscarEstado(slug: string): Estado | undefined {
  return ESTADOS.find((e) => e.slug === slug.toLowerCase());
}

/** Lista oficial do IBGE (dados/ibge/municipios.json). */
export function municipiosDe(sigla: Estado["sigla"]): string[] {
  return (municipios as Record<string, string[]>)[sigla] ?? [];
}

export function slugCidade(nome: string): string {
  return normalizarTexto(nome).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function cidadePorSlug(sigla: Estado["sigla"], slug: string): string | undefined {
  return municipiosDe(sigla).find((m) => slugCidade(m) === slug);
}
