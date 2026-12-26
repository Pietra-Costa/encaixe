import Link from 'next/link';
import { Quadro } from '@/componentes/crm/Quadro';
import { SeloProposta } from '@/componentes/crm/Selos';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { Selo } from '@/componentes/ui/Selo';
import { cartaoDoFunil } from '@/dominio/cartao';
import { filaDeAtendimento } from '@/dominio/conversa';
import { formatarMoeda } from '@/dominio/formato';
import { acoesDeHoje } from '@/dominio/funil';
import { numerosDoFunil } from '@/dominio/numeros';
import { ROTULO_ETAPA } from '@/dominio/rotulos';
import type { Espaco, Etapa } from '@/esquemas/espaco';

type Props = { espaco: Espaco; agora: Date };

/** RN-52 a RN-54 */
export function SecaoNumeros({ espaco, agora }: Props) {
  const n = numerosDoFunil(espaco, agora), esperando = filaDeAtendimento(espaco).filter((f) => f.esperaDesde).length;
  const numeros = [
    { rotulo: 'Esperando resposta', valor: String(esperando), href: '/atendimento', alerta: false }, { rotulo: 'Ações atrasadas', valor: String(n.atrasadas), href: '#hoje', alerta: n.atrasadas > 0 },
    { rotulo: 'Valor em aberto', valor: formatarMoeda(n.valorEmAberto), href: '/funil', alerta: false }, { rotulo: 'Conversão', valor: n.conversao === null ? 'Ainda sem dados' : `${n.conversao}%`, href: '/funil', alerta: false },
  ];
  return (
    <dl className="grid grid-cols-2 rounded-cartao border border-borda bg-superficie xl:grid-cols-4">
      {numeros.map(({ rotulo, valor, href, alerta }) => (
        <div key={rotulo} className="relative border-borda px-5 py-4 odd:border-r nth-[-n+2]:border-b xl:border-r xl:border-b-0! xl:last:border-r-0 hover:bg-superficie-suave">
          <dt className="text-texto-suave"><Link href={href} className="after:absolute after:inset-0">{rotulo}</Link></dt>
          <dd className={`font-titulo text-2xl font-bold tabular-nums sm:text-3xl ${alerta ? 'text-alerta' : ''}`}>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Quantos pedidos em cada etapa, com largura proporcional. */
export function SecaoCaminho({ espaco }: { espaco: Espaco }) {
  const etapas = (Object.keys(ROTULO_ETAPA) as Etapa[]).map((e) => ({ e, n: espaco.pedidos.filter((p) => p.etapa === e).length }));
  return (
    <section aria-labelledby="titulo-caminho">
      <div className="mb-3 flex items-baseline justify-between"><h2 id="titulo-caminho" className="text-xl font-bold">Pedidos por etapa</h2><Link href="/funil" className="font-semibold underline underline-offset-4">Abrir funil</Link></div>
      <ol className="grid gap-px overflow-hidden rounded-cartao border border-borda bg-borda sm:flex">
        {etapas.map(({ e, n }) => (
          <li key={e} style={{ flexGrow: n + 1.5 }} className="flex items-baseline justify-between gap-2 bg-superficie px-4 py-2.5 sm:block sm:basis-0 sm:py-3">
            <span className="order-2 font-titulo text-2xl font-bold tabular-nums">{n}</span><span className="block text-texto-suave">{ROTULO_ETAPA[e]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** RN-19 */
export function SecaoHoje({ espaco, agora }: Props) {
  const lista = acoesDeHoje(espaco, agora).map((p) => cartaoDoFunil(espaco, p, agora));
  return (
    <section id="hoje" aria-labelledby="titulo-hoje" className="min-w-0 scroll-mt-20">
      <h2 id="titulo-hoje" className="mb-3 text-xl font-bold">Para fazer hoje</h2>
      {lista.length === 0 ? <EstadoVazio titulo="Nada pendente para hoje" /> : (
        <ul className="overflow-hidden rounded-cartao border border-borda bg-superficie">
          {lista.map((c) => (
            <li key={c.id} className="border-b border-borda last:border-0">
              <Link href={`/atendimento?cliente=${c.clienteId}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-superficie-suave">
                <span className="min-w-0"><span className="block font-semibold">{c.acao?.texto}</span><span className="block truncate text-texto-suave">{c.nome}, {c.ambientes.toLowerCase()}</span></span>
                {c.acao?.atrasada && <Selo tom="falta" className="shrink-0">{c.acao.quando === 'ontem' ? 'Era ontem' : `Era ${c.acao.quando}`}</Selo>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SecaoProjetos({ espaco, agora }: Props) {
  const lista = [...espaco.pedidos].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).map((p) => cartaoDoFunil(espaco, p, agora)).filter((c) => c.movel).slice(0, 6);
  return (
    <section aria-labelledby="titulo-projetos" className="min-w-0">
      <h2 id="titulo-projetos" className="mb-3 text-xl font-bold">Projetos na bancada</h2>
      {lista.length === 0 ? <EstadoVazio titulo="Nenhum projeto montado">Monte o primeiro a partir de uma conversa.</EstadoVazio> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {lista.map((c) => (
            <li key={c.id}>
              <Link href={`/clientes/${c.clienteId}`} className="block overflow-hidden rounded-cartao border border-borda bg-superficie transition-colors hover:border-borda-campo">
                <Quadro movel={c.movel} className="h-36" />
                <span className="block px-4 py-3">
                  <span className="flex justify-between gap-2"><span className="truncate font-semibold">{c.nome}</span><span className="tabular-nums">{c.valor}</span></span>
                  <span className="mt-1.5 flex items-center justify-between gap-2"><span className="truncate text-texto-suave">{c.ambientes}</span><SeloProposta situacao={c.proposta} /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
