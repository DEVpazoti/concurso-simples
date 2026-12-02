import { TAMANHO_SOCIAL, imagemSocial } from "@/lib/imagem-social";

export const alt = "Concursos públicos abertos em SP, RJ, MG e ES, explicados de forma simples";
export const size = TAMANHO_SOCIAL;
export const contentType = "image/png";

export default function Imagem() {
  return imagemSocial({
    etiqueta: "São Paulo · Rio de Janeiro · Minas Gerais · Espírito Santo",
    titulo: "Concursos públicos abertos perto de você, sem complicação",
    linha: "Salário, vagas, requisitos e datas de cada concurso, em linguagem simples.",
  });
}
