export type ItemDoGrafico = { rotulo: string; valor: number; texto: string; detalhe: string };
type Props = { itens: ItemDoGrafico[]; titulo: string; colunas: [string, string, string] };

function Dica({ i, className }: { i: ItemDoGrafico; className: string }) {
  return <span role="tooltip" className={`pointer-events-none absolute z-10 rounded-controle bg-inverso px-2.5 py-1.5 text-sm whitespace-nowrap text-sobre-inverso opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${className}`}><span className="font-semibold tabular-nums">{i.texto}</span><span className="block">{i.detalhe}</span></span>;
}
function Tabela({ itens, titulo, colunas }: Props) {
  return (
    <details className="mt-3 text-sm">
      <summary className="inline-flex min-h-8 cursor-pointer items-center underline underline-offset-4">Ver em tabela</summary>
      <table className="mt-1 w-full tabular-nums"><caption className="sr-only">{titulo}</caption>
        <thead><tr className="border-b border-borda text-left">{colunas.map((c, i) => <th key={c} scope="col" className={`py-1 font-semibold ${i ? 'text-right' : ''}`}>{c}</th>)}</tr></thead>
        <tbody>{itens.map((i) => <tr key={i.rotulo} className="border-b border-borda"><th scope="row" className="py-1 text-left font-normal">{i.rotulo}</th><td className="text-right">{i.texto}</td><td className="text-right">{i.detalhe}</td></tr>)}</tbody>
      </table>
    </details>
  );
}
const maior = (itens: ItemDoGrafico[]) => Math.max(1, ...itens.map((i) => i.valor));

/** Evolução no tempo. Só o maior valor e o último levam número: o resto aparece ao passar por cima. */
export function GraficoColunas(p: Props) {
  const max = maior(p.itens), topo = p.itens.findIndex((i) => i.valor === max);
  return (
    <div>
      <ol className="flex h-52 items-end gap-3 border-b border-borda-campo pt-7 sm:gap-5">
        {p.itens.map((i, n) => (
          <li key={i.rotulo} tabIndex={0} aria-label={`${i.rotulo}: ${i.texto}, ${i.detalhe}`} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            {(n === topo || n === p.itens.length - 1) && i.valor > 0 && <span className="mb-1 text-sm font-semibold whitespace-nowrap tabular-nums group-hover:opacity-0 group-focus-visible:opacity-0">{i.texto}</span>}
            <span style={{ height: `${(i.valor / max) * 88}%` }} className="block w-full max-w-10 rounded-t bg-grafico group-hover:opacity-80" />
            <Dica i={i} className={`bottom-full -mb-7 ${n === 0 ? 'left-0' : n === p.itens.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`} />
          </li>
        ))}
      </ol>
      <div aria-hidden className="mt-1.5 flex gap-3 text-sm text-texto-suave sm:gap-5">{p.itens.map((i) => <span key={i.rotulo} className="flex-1 text-center">{i.rotulo}</span>)}</div>
      <Tabela {...p} />
    </div>
  );
}
/** Comparação entre categorias, da maior para a menor. */
export function GraficoBarras(p: Props) {
  const max = maior(p.itens);
  return (
    <div>
      <ol className="grid gap-3">
        {p.itens.map((i) => (
          <li key={i.rotulo} tabIndex={0} aria-label={`${i.rotulo}: ${i.texto}, ${i.detalhe}`} className="group relative">
            <span className="flex justify-between gap-3 text-sm"><span>{i.rotulo}</span><span className="font-semibold tabular-nums">{i.texto}</span></span>
            <span style={{ width: `${Math.max(1, (i.valor / max) * 100)}%` }} className="mt-1 block h-3.5 rounded-r bg-grafico group-hover:opacity-80" />
            <Dica i={i} className="right-0 bottom-full" />
          </li>
        ))}
      </ol>
      <Tabela {...p} />
    </div>
  );
}
