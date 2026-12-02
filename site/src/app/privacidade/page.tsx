import type { Metadata } from "next";
import { NOME_SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacidade",
  description: `Como o ${NOME_SITE} trata seus dados.`,
  alternates: { canonical: "/privacidade" },
};

export default function Privacidade() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 leading-relaxed text-zinc-700">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Privacidade</h1>
      <p>Resumo: para consultar concursos você não precisa criar conta nem informar nenhum dado pessoal.</p>

      <h2 className="text-lg font-bold text-zinc-900">O que coletamos</h2>
      <p>
        Nada que identifique você. Não pedimos nome, e-mail, CPF ou telefone, e não usamos cookies de propaganda ou de
        rastreamento.
      </p>
      <p>
        Como todo site, o servidor que hospeda as páginas (Vercel) registra dados técnicos de acesso, como endereço IP e
        tipo de navegador, para funcionar e se proteger de ataques. Esses registros são temporários e não são usados para
        identificar você.
      </p>

      <h2 className="text-lg font-bold text-zinc-900">Links para outros sites</h2>
      <p>
        Os botões de inscrição e de edital levam aos sites oficiais das bancas e órgãos. Lá valem as regras de privacidade
        de cada um. A inscrição é feita no site oficial, nunca aqui.
      </p>

      <h2 className="text-lg font-bold text-zinc-900">Mudanças</h2>
      <p>
        Se um dia o site passar a ter conta, alertas por e-mail ou planos pagos, esta página será atualizada antes, dizendo
        quais dados são usados e para quê, conforme a Lei Geral de Proteção de Dados (LGPD).
      </p>
      <p className="text-sm text-zinc-500">Última atualização: dezembro de 2026.</p>
    </div>
  );
}
