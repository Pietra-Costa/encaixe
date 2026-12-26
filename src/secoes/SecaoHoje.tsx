import Link from 'next/link';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { Selo } from '@/componentes/ui/Selo';
import { cartaoDoFunil } from '@/dominio/cartao';
import { formatarMoeda } from '@/dominio/formato';
import { acoesDeHoje } from '@/dominio/funil';
import { numerosDoFunil } from '@/dominio/numeros';
import type { Espaco } from '@/esquemas/espaco';

/** RN-19 e RN-52 */
export function SecaoHoje({ espaco, agora }: { espaco: Espaco; agora: Date }) {
  const n = numerosDoFunil(espaco, agora), lista = acoesDeHoje(espaco, agora).map((p) => cartaoDoFunil(espaco, p, agora));
  const numeros = [['Ações atrasadas', String(n.atrasadas)], ['Valor em aberto', formatarMoeda(n.valorEmAberto)], ['Conversão', n.conversao === null ? 'ainda sem dados' : `${n.conversao}%`]];
  return (
    <section aria-labelledby="titulo-hoje" className="grid gap-5 lg:grid-cols-[auto_1fr] lg:gap-12">
      <dl className="flex flex-wrap gap-x-8 gap-y-3 lg:flex-col">
        {numeros.map(([r, v]) => <div key={r}><dt className="text-texto-suave">{r}</dt><dd className="font-titulo text-2xl font-bold tabular-nums">{v}</dd></div>)}
      </dl>
      <div className="min-w-0">
        <h2 id="titulo-hoje" className="mb-2 text-xl font-bold">Hoje</h2>
        {lista.length === 0 ? <EstadoVazio titulo="Nada pendente para hoje" /> : (
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {lista.map((c) => (
              <li key={c.id} className="border-t border-borda">
                <Link href={`/atendimento?cliente=${c.clienteId}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-superficie-suave">
                  <span className="min-w-0"><span className="font-semibold">{c.nome}</span><span className="block truncate text-texto-suave">{c.acao?.texto}</span></span>
                  {c.acao?.atrasada ? <Selo tom="falta" className="shrink-0">Era para {c.acao.quando}</Selo> : <span className="shrink-0 text-texto-suave">hoje</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
