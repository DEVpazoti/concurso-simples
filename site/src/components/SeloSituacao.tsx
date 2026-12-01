import { ROTULO_SITUACAO, type Situacao } from "@/lib/concursos";

const CORES: Record<Situacao, string> = {
  aberto: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  em_breve: "bg-sky-100 text-sky-800 ring-sky-600/20",
  aguardando_prova: "bg-amber-100 text-amber-800 ring-amber-600/20",
  encerrado: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
  sem_data: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
};

export function SeloSituacao({ situacao }: { situacao: Situacao }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${CORES[situacao]}`}>
      {situacao === "aberto" && <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden />}
      {ROTULO_SITUACAO[situacao]}
    </span>
  );
}
