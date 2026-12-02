// Nome e endereço do site num lugar só: trocar aqui troca em tudo.
export const NOME_SITE = "Concurso Simples"; // nome provisório
export const URL_SITE =
  process.env.NEXT_PUBLIC_URL_SITE?.replace(/[^\x21-\x7e]/g, "") || "http://localhost:3010";
// Onde as pessoas avisam erros nos dados.
export const URL_REPOSITORIO = "https://github.com/DEVpazoti/concurso-simples";
