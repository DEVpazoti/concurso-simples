/** Faixa verde do topo, usada nas páginas de estado e cidade. */
export function Hero({
  titulo,
  subtitulo,
  numeros,
  antes,
}: {
  titulo: string;
  subtitulo: string;
  numeros: { rotulo: string; valor: string }[];
  antes?: React.ReactNode;
}) {
  return (
    <section className="bg-gradient-to-b from-emerald-800 to-emerald-700 text-white">
      <div className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:pt-12 sm:pb-24">
        {antes}
        <h1 className="max-w-3xl text-3xl leading-tight font-bold tracking-tight sm:text-5xl">{titulo}</h1>
        <p className="mt-4 max-w-xl text-lg text-emerald-50/90">{subtitulo}</p>
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
          {numeros.map((n) => (
            <div key={n.rotulo}>
              <dt className="text-sm text-emerald-100/80">{n.rotulo}</dt>
              <dd className="text-3xl font-bold">{n.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
