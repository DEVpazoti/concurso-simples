import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-zinc-600">O concurso pode ter sido removido ou o endereço está errado.</p>
      <Link href="/" className="inline-block rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white">
        Ver todos os concursos
      </Link>
    </div>
  );
}
