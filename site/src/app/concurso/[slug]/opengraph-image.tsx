import { TAMANHO_SOCIAL, imagemSocial } from "@/lib/imagem-social";
import { buscarConcurso, concursos, destaqueSalario, formatarVagas, textoNiveis, totalVagas } from "@/lib/concursos";

export const alt = "Resumo do concurso: salário, vagas e escolaridade";
export const size = TAMANHO_SOCIAL;
export const contentType = "image/png";

export function generateStaticParams() {
  return concursos.map((c) => ({ slug: c.slug }));
}

export default async function Imagem({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = buscarConcurso(slug);
  if (!c) return imagemSocial({ etiqueta: "Concurso público", titulo: "Concurso não encontrado" });
  const local = c.municipio ? `${c.municipio} - ${c.uf}` : c.esfera === "federal" ? "Federal" : `Estadual · ${c.uf}`;
  return imagemSocial({
    etiqueta: [local, c.banca].filter(Boolean).join(" · "),
    titulo: c.orgao,
    numeros: [
      { rotulo: "Salário", valor: destaqueSalario(c.cargos, c) },
      { rotulo: "Vagas", valor: formatarVagas(totalVagas(c.cargos), c.cargos.some((x) => x.cadastro_reserva)) },
      { rotulo: "Escolaridade", valor: textoNiveis(c.cargos) },
    ],
  });
}
