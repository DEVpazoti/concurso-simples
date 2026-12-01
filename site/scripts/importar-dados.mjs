// Junta os concursos conferidos (../dados) num único JSON que o site importa.
// Rode com: npm run dados
// O arquivo gerado (src/data/concursos.json) fica versionado, então o deploy
// não depende da pasta ../dados existir no servidor.
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, basename } from "node:path";

const DADOS = join(import.meta.dirname, "..", "..", "dados");
const ORIGEM = existsSync(join(DADOS, "publicados")) ? join(DADOS, "publicados") : join(DADOS, "gabarito");
const DESTINO = join(import.meta.dirname, "..", "src", "data", "concursos.json");

const fontes = JSON.parse(readFileSync(join(DADOS, "fontes.json"), "utf-8"));

const concursos = readdirSync(ORIGEM)
  .filter((f) => f.endsWith(".json"))
  .map((arquivo) => {
    const slug = basename(arquivo, ".json");
    const dados = JSON.parse(readFileSync(join(ORIGEM, arquivo), "utf-8"));
    const fonte = fontes[slug] ?? {};
    // Concursos montados de resumo de notícia ainda não foram conferidos no edital: o site avisa
    const naoConferido = (dados.alertas ?? []).some((a) => a.includes("não conferidos no edital"));
    const aviso =
      fonte.aviso ??
      (naoConferido ? "Resumo preliminar: confira cargos, salários e datas no edital oficial antes de se inscrever." : null);
    return {
      slug,
      inscricao_url: fonte.inscricao_url ?? null,
      edital_url: fonte.edital_url ?? null,
      aviso,
      conferido: !naoConferido,
      ...dados,
    };
  });

writeFileSync(DESTINO, JSON.stringify(concursos, null, 2) + "\n", "utf-8");
console.log(`${concursos.length} concursos de ${ORIGEM} -> ${DESTINO}`);
