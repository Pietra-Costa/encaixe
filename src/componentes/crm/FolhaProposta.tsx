import type { ReactNode } from 'react';
import { Miniatura } from '@/componentes/movel/Miniatura';
import { VisorAmbientes } from '@/componentes/movel/VisorAmbientes';
import { TemaLoja } from '@/componentes/marca/TemaLoja';
import { formatarData, diaDe } from '@/dominio/datas';
import { formatarMedida, formatarValorExato } from '@/dominio/formato';
import { nomeDoAcabamento } from '@/dominio/materiais';
import { ROTULO_AMBIENTE, ROTULO_FERRAGEM } from '@/dominio/rotulos';
import type { VistaProposta } from '@/dominio/vista';

/** RN-27: a mesma folha na prévia da loja, na página do cliente e no papel. */
export function FolhaProposta({ vista: v, topo, acoes }: { vista: VistaProposta; topo?: ReactNode; acoes?: ReactNode }) {
  const visor = v.ambientes.map((a) => ({ id: a.id, nome: ROTULO_AMBIENTE[a.tipo], largura: a.largura, desenho: a.desenho }));
  return (
    <TemaLoja marca={v.loja} className="bg-superficie text-texto">
      <div className="bg-acao px-5 py-6 text-sobre-acao sm:px-8"><p className="font-titulo text-2xl font-bold break-words">{v.loja.nome}</p><p>{v.loja.contato}</p></div>
      {topo}
      <div className="px-5 pt-7 pb-5 sm:px-8">
        <h1 className="text-3xl leading-tight font-bold break-words text-titulo sm:text-4xl">{v.cliente.split(' ')[0]}, este é o seu projeto</h1>
        <p className="mt-3 max-w-prose text-lg break-words whitespace-pre-wrap">{v.mensagem}</p>
      </div>
      <div className="print:hidden"><VisorAmbientes ambientes={visor} className="h-80 sm:h-[28rem]" /></div>
      <div className="hidden gap-3 px-8 print:grid print:grid-cols-2">{visor.map((a) => <Miniatura key={a.id} desenho={a.desenho} largura={a.largura} titulo={a.nome} className="h-48 w-full" />)}</div>
      <div className="grid gap-8 px-5 py-7 sm:px-8">
        {v.ambientes.map((a) => (
          <section key={a.id} className="break-inside-avoid">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-acao pb-2">
              <h2 className="text-2xl font-bold text-titulo">{ROTULO_AMBIENTE[a.tipo]}</h2>{a.preco !== undefined && <p className="font-titulo text-xl font-bold tabular-nums">{formatarValorExato(a.preco)}</p>}
            </div>
            <p className="mt-2 text-texto-suave">Parede de {formatarMedida(a.largura)} por {formatarMedida(a.altura)}. {nomeDoAcabamento(a.desenho)}. Ferragem {ROTULO_FERRAGEM[a.desenho.ferragem].toLowerCase()}.</p>
            <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">{a.desenho.modulos.map((m) => <li key={m.id} className="flex justify-between gap-3 border-b border-borda py-1.5"><span>{m.nome}</span><span className="shrink-0 text-texto-suave tabular-nums">{Math.round(m.largura / 10)} cm</span></li>)}</ul>
          </section>
        ))}
        <section className="break-inside-avoid rounded-cartao bg-superficie-suave p-5">
          <h2 className="font-titulo font-bold">Investimento total</h2>
          <p className="font-titulo text-4xl font-bold break-words text-titulo tabular-nums">{formatarValorExato(v.total)}</p>
          <p className="mt-2">{v.parcelas.length === 0 ? 'À vista.' : `${v.entrada > 0 ? `Entrada de ${formatarValorExato(v.entrada)} e ` : ''}${v.parcelas.length} ${v.parcelas.length === 1 ? 'parcela' : 'parcelas'} de ${formatarValorExato(v.parcelas[0]!)}${v.parcelas.at(-1) !== v.parcelas[0] ? `, a última de ${formatarValorExato(v.parcelas.at(-1)!)}` : ''}.`}</p>
          {v.venceEm && v.situacao !== 'aprovada' && <p className="mt-1">Vale até {formatarData(diaDe(new Date(v.venceEm)))}.</p>}
        </section>
        {acoes}
      </div>
    </TemaLoja>
  );
}
