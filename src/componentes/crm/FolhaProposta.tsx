'use client';

import { useState, type ReactNode } from 'react';
import { TemaLoja } from '@/componentes/marca/TemaLoja';
import { VisorAmbientes } from '@/componentes/movel/VisorAmbientes';
import { Vista2D } from '@/componentes/movel/Vista2D';
import { diaDe, formatarData } from '@/dominio/datas';
import { formatarMedida, formatarValorExato } from '@/dominio/formato';
import { formatarQuantidade, temTampo } from '@/dominio/lista';
import { ESTILO, nomeDoAcabamento, TAMPO } from '@/dominio/materiais';
import type { Diferenca, OpcaoVista } from '@/dominio/oferta';
import { ROTULO_COMPOSICAO } from '@/dominio/preco';
import { ROTULO_AMBIENTE, ROTULO_FERRAGEM } from '@/dominio/rotulos';
import type { VistaProposta } from '@/dominio/vista';
import type { Composicao, Desenho } from '@/esquemas/espaco';

const resumo = (d: Desenho) => [`Estilo ${ESTILO[d.estilo].nome.toLowerCase()}`, nomeDoAcabamento(d), d.modulos.some(temTampo) && `Tampo de ${TAMPO[d.tampo].nome.toLowerCase()}`, `Ferragem ${ROTULO_FERRAGEM[d.ferragem].toLowerCase()}`].filter(Boolean).join('. ');
const partes = Object.keys(ROTULO_COMPOSICAO) as (keyof Composicao)[];

function EscolhaOpcao({ menor, completa, diferencas, valor, aoMudar }: { menor: OpcaoVista; completa: OpcaoVista; diferencas: Diferenca[]; valor: boolean; aoMudar: (completa: boolean) => void }) {
  const itens = [{ completa: false, nome: 'Essencial', texto: 'O principal, por menos', o: menor }, { completa: true, nome: 'Completa', texto: 'Tudo como você imaginou', o: completa }];
  return (
    <fieldset className="px-5 pb-6 sm:px-8">
      <legend className="mb-2 font-titulo text-xl font-bold text-titulo">Você tem duas opções</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {itens.map((i) => (
          <label key={i.nome} className="flex cursor-pointer gap-3 rounded-cartao border-2 border-borda p-4 has-checked:border-acao has-checked:bg-superficie-suave has-focus-visible:outline-3 has-focus-visible:outline-foco">
            <input type="radio" name="opcao" checked={valor === i.completa} onChange={() => aoMudar(i.completa)} className="mt-1.5 size-5 shrink-0 accent-completo" />
            <span><span className="block font-titulo text-lg font-bold">{i.nome}</span><span className="block text-texto-suave">{i.texto}</span><span className="mt-1 block font-titulo text-2xl font-bold tabular-nums">{formatarValorExato(i.o.total)}</span></span>
          </label>
        ))}
      </div>
      {diferencas.map((d) => (
        <div key={d.id} className="mt-4 rounded-cartao bg-superficie-suave p-4 break-inside-avoid">
          <h3 className="font-bold">O que muda na Essencial{diferencas.length > 1 && `: ${ROTULO_AMBIENTE[d.tipo].toLowerCase()}`}</h3>
          <ul className="mt-1">{d.mudam.map((t) => <li key={t} className="border-b border-borda py-1.5 last:border-0">{t}</li>)}</ul>
          {d.iguais.length > 0 && <p className="mt-2 text-texto-suave"><span className="font-semibold text-texto">Igual nas duas:</span> {d.iguais.map((t, i) => (i && !t.startsWith('MDF') ? t.charAt(0).toLowerCase() + t.slice(1) : t)).join(', ')}.</p>}
        </div>
      ))}
    </fieldset>
  );
}

/** RN-27: a mesma folha na prévia da loja, na página do cliente e no papel. */
export function FolhaProposta({ vista: v, topo, acoes }: { vista: VistaProposta; topo?: ReactNode; acoes?: (escolha: { completa: boolean; total: number }) => ReactNode }) {
  const [querCompleta, setQuerCompleta] = useState(false), completa = Boolean(v.completa) && querCompleta, o: OpcaoVista = completa ? v.completa! : v;
  const visor = o.ambientes.map((a) => ({ id: a.id, nome: ROTULO_AMBIENTE[a.tipo], largura: a.largura, altura: a.altura, desenho: a.desenho }));
  return (
    <TemaLoja marca={v.loja} className="bg-superficie text-texto">
      <div className="bg-acao px-5 py-6 text-sobre-acao sm:px-8"><p className="font-titulo text-2xl font-bold break-words">{v.loja.nome}</p><p>{v.loja.contato}</p></div>
      {topo}
      <div className="px-5 pt-7 pb-5 sm:px-8">
        <h1 className="text-3xl leading-tight font-bold break-words text-titulo sm:text-4xl">{v.cliente.split(' ')[0]}, este é o seu projeto</h1>
        <p className="mt-3 max-w-prose text-lg break-words whitespace-pre-wrap">{v.mensagem}</p>
      </div>
      {v.completa && <EscolhaOpcao menor={v} completa={v.completa} diferencas={v.diferencas ?? []} valor={completa} aoMudar={setQuerCompleta} />}
      <div className="h-[26rem] sm:h-[32rem] print:hidden"><VisorAmbientes ambientes={visor} className="min-h-0" /></div>
      <div className="hidden px-4 print:block">{visor.map((a) => <Vista2D key={a.id} desenho={a.desenho} largura={a.largura} altura={a.altura} titulo={a.nome} className="break-inside-avoid grid-cols-2" />)}</div>
      <div className="grid gap-8 px-5 py-7 sm:px-8">
        {o.ambientes.map((a) => (
          <section key={a.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-acao pb-2">
              <h2 className="text-2xl font-bold text-titulo">{ROTULO_AMBIENTE[a.tipo]}</h2>{a.preco !== undefined && <p className="font-titulo text-xl font-bold tabular-nums">{formatarValorExato(a.preco)}</p>}
            </div>
            <p className="mt-2 text-texto-suave">Parede de {formatarMedida(a.largura)} por {formatarMedida(a.altura)}. {resumo(a.desenho)}.</p>
            <div className={a.materiais ? 'mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2 print:grid-cols-2' : 'mt-4'}>
              <div className="break-inside-avoid"><h3 className="font-bold">Móveis</h3><ul className={a.materiais ? '' : 'grid gap-x-8 sm:grid-cols-2'}>{a.desenho.modulos.map((m) => <li key={m.id} className="flex justify-between gap-3 border-b border-borda py-1.5"><span>{m.nome}</span><span className="shrink-0 text-texto-suave tabular-nums">{Math.round(m.largura / 10)} cm</span></li>)}</ul></div>
              {a.materiais && <div className="break-inside-avoid"><h3 className="font-bold">Materiais</h3><ul>{a.materiais.map((i) => <li key={i.chave} className="flex justify-between gap-3 border-b border-borda py-1.5"><span>{i.nome}</span><span className="shrink-0 text-texto-suave tabular-nums">{formatarQuantidade(i.quantidade, i.unidade)}</span></li>)}</ul></div>}
            </div>
          </section>
        ))}
        <section className="break-inside-avoid rounded-cartao bg-superficie-suave p-5">
          {o.composicao && (
            <div className="mb-5"><h2 className="font-titulo font-bold">Para onde vai cada valor</h2>
              <dl>{partes.filter((k) => o.composicao![k] > 0).map((k) => <div key={k} className="flex justify-between gap-3 border-b border-borda py-1.5"><dt>{ROTULO_COMPOSICAO[k]}</dt><dd className="shrink-0 tabular-nums">{formatarValorExato(o.composicao![k])}</dd></div>)}</dl>
            </div>
          )}
          <h2 className="font-titulo font-bold">Investimento total</h2>
          <p className="font-titulo text-4xl font-bold break-words text-titulo tabular-nums">{formatarValorExato(o.total)}</p>
          <p className="mt-2">{o.parcelas.length === 0 ? 'À vista.' : `${o.entrada > 0 ? `Entrada de ${formatarValorExato(o.entrada)} e ` : ''}${o.parcelas.length} ${o.parcelas.length === 1 ? 'parcela' : 'parcelas'} de ${formatarValorExato(o.parcelas[0]!)}${o.parcelas.at(-1) !== o.parcelas[0] ? `, a última de ${formatarValorExato(o.parcelas.at(-1)!)}` : ''}.`}</p>
          {v.venceEm && v.situacao !== 'aprovada' && <p className="mt-1">Vale até {formatarData(diaDe(new Date(v.venceEm)))}.</p>}
        </section>
        {acoes?.({ completa, total: o.total })}
      </div>
    </TemaLoja>
  );
}
