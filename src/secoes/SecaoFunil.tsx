'use client';

import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { cva } from 'class-variance-authority';
import { ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';
import { useOptimistic, useState, useTransition } from 'react';
import { marcarPerda, moverPedido } from '@/app/acoes/atendimento';
import { CamposPerda } from '@/componentes/crm/CamposPerda';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { PainelMover, pedirMudanca, type Recusa } from '@/componentes/crm/PainelMover';
import { Quadro } from '@/componentes/crm/Quadro';
import { SeloProposta } from '@/componentes/crm/Selos';
import { Avatar } from '@/componentes/ui/Avatar';
import { Botao } from '@/componentes/ui/Botao';
import { Dialogo, JanelaDialogo } from '@/componentes/ui/Dialogo';
import { Selecao } from '@/componentes/ui/Selecao';
import { Selo } from '@/componentes/ui/Selo';
import type { CartaoDoFunil } from '@/dominio/cartao';
import { formatarMoeda } from '@/dominio/formato';
import { ROTULO_ETAPA } from '@/dominio/rotulos';
import type { Etapa } from '@/esquemas/espaco';

const ETAPAS = Object.keys(ROTULO_ETAPA) as Etapa[];
const estiloColuna = cva('min-w-0 flex-col rounded-cartao transition-colors lg:flex lg:min-h-96 lg:bg-superficie-suave lg:p-2', {
  variants: { alvo: { true: 'lg:bg-marca-suave', false: '' }, ativa: { true: 'flex', false: 'hidden' } },
});

function Conteudo({ c }: { c: CartaoDoFunil }) {
  return (
    <>
      {c.movel && <Quadro movel={c.movel} className="h-24" />}
      <span className="block px-3 pt-2.5">
        <span className="block truncate font-semibold">{c.nome}</span>
        <span className="block truncate text-texto-suave">{c.ambientes}</span>
        {c.valor && <span className="mt-0.5 block font-titulo text-lg font-bold tabular-nums">{c.valor}</span>}
        {c.falta && <span className="mt-1.5 block text-sm">{c.falta}</span>}
        {(c.proposta === 'respondida' || c.proposta === 'vencida' || c.proposta === 'aberta') && <span className="mt-1.5 block"><SeloProposta situacao={c.proposta} /></span>}
        {c.entrega && <span className="mt-1.5 block"><Selo tom="completo">{c.entrega}</Selo></span>}
      </span>
    </>
  );
}

function Card({ c }: { c: CartaoDoFunil }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: c.id });
  return (
    <li className={`overflow-hidden rounded-cartao border border-borda bg-superficie transition-colors hover:border-borda-campo ${isDragging ? 'opacity-40' : ''}`}>
      <div ref={setNodeRef} {...listeners} className="cursor-grab touch-manipulation"><Link href={`/clientes/${c.clienteId}`} draggable={false} className="block -outline-offset-3"><Conteudo c={c} /></Link></div>
      <div className="flex items-center justify-between gap-1 py-1 pr-1 pl-3">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="flex shrink-0 -space-x-0.5">{c.equipe.map((p) => <Avatar key={p.id} iniciais={p.iniciais} nome={p.nome} className="size-6 text-[0.625rem]" />)}</span>
          {c.acao && <span className={`truncate text-sm ${c.acao.atrasada ? 'font-semibold text-alerta' : 'text-texto-suave'}`}><span className="sr-only">{c.acao.atrasada ? 'Atrasado, era ' : 'Agir '}</span>{c.acao.quando}</span>}
        </span>
        <Dialogo titulo={`Mover ${c.nome}`} botao={<ArrowRightLeft aria-hidden className="size-4" />} rotuloBotao={`Mover ${c.nome}`} variante="discreto" tamanho="icone"><PainelMover acao={moverPedido} pedidoId={c.id} clienteId={c.clienteId} etapa={c.etapa} />{c.etapa !== 'fechado' && <details className="mt-4 border-t border-borda pt-4"><summary className="cursor-pointer font-semibold">A venda não fechou</summary><div className="mt-3"><FormularioAcao acao={marcarPerda} ocultos={{ pedidoId: c.id }} textoBotao="Salvar motivo"><CamposPerda /></FormularioAcao></div></details>}</Dialogo>
      </div>
    </li>
  );
}

function Coluna({ etapa, cartoes, ativa }: { etapa: Etapa; cartoes: CartaoDoFunil[]; ativa: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: etapa });
  return (
    <section ref={setNodeRef} aria-label={ROTULO_ETAPA[etapa]} className={estiloColuna({ alvo: isOver, ativa })}>
      {cartoes.length === 0 ? <p className="px-1 py-3 text-center text-texto-suave">Nenhum pedido aqui</p> : <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">{cartoes.map((c) => <Card key={c.id} c={c} />)}</ul>}
    </section>
  );
}

export function SecaoFunil({ cartoes }: { cartoes: CartaoDoFunil[] }) {
  const [visiveis, moverNaTela] = useOptimistic(cartoes, (lista, m: { id: string; etapa: Etapa }) => lista.map((c) => (c.id === m.id ? { ...c, etapa: m.etapa } : c)));
  const [arrastando, setArrastando] = useState<string | null>(null), [ativa, setAtiva] = useState<Etapa>('chegou');
  const [recusa, setRecusa] = useState<(Recusa & { cartao: CartaoDoFunil }) | null>(null);
  const [, iniciar] = useTransition();
  const sensores = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }));
  const [pessoa, setPessoa] = useState(''), pessoas = Object.fromEntries(cartoes.flatMap((c) => c.equipe.map((p) => [p.id, p.nome])));
  const daEtapa = (e: Etapa) => visiveis.filter((c) => c.etapa === e && (!pessoa || c.equipe.some((p) => p.id === pessoa))), movido = visiveis.find((c) => c.id === arrastando);

  function soltar({ active, over }: DragEndEvent) {
    setArrastando(null);
    const cartao = visiveis.find((c) => c.id === active.id), destino = over?.id as Etapa | undefined;
    if (!cartao || !destino || destino === cartao.etapa) return;
    iniciar(async () => {
      moverNaTela({ id: cartao.id, etapa: destino });
      const resultado = await pedirMudanca(moverPedido, cartao.id, destino);
      if (!resultado.ok) setRecusa({ destino, resultado, cartao });
    });
  }
  return (
    <DndContext id="funil" sensors={sensores} onDragStart={(e) => setArrastando(String(e.active.id))} onDragCancel={() => setArrastando(null)} onDragEnd={soltar}>
      <Selecao rotulo="Quem cuida" rotuloOculto required opcoes={pessoas} vazio="Toda a equipe" value={pessoa} onChange={(e) => setPessoa(e.target.value)} className="mb-4 max-w-56 lg:absolute lg:top-0 lg:right-0 lg:mb-0" />
      {/* No celular, uma etapa por vez. No computador, a trena mede o caminho inteiro. */}
      <div role="group" aria-label="Escolher etapa" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:hidden">
        {ETAPAS.map((e) => <Botao key={e} tamanho="compacto" variante={ativa === e ? 'escolhido' : 'secundario'} aria-pressed={ativa === e} onClick={() => setAtiva(e)} className="justify-between!"><span className="truncate">{ROTULO_ETAPA[e]}</span><span className="tabular-nums">{daEtapa(e).length}</span></Botao>)}
      </div>
      <div className="mt-3 lg:mt-0 relative lg:overflow-x-auto lg:pb-3">
        <div className="lg:min-w-[66rem]">
          <div aria-hidden className="mb-2 hidden grid-cols-6 gap-3 lg:grid">
            {ETAPAS.map((e) => {
              const lista = daEtapa(e), soma = lista.reduce((s, c) => s + c.centavos, 0);
              return <div key={e} className="border-t-3 border-marca px-1 pt-2"><p className="flex items-baseline justify-between gap-2 font-titulo font-bold"><span className="truncate">{ROTULO_ETAPA[e]}</span><span className="font-sans font-normal text-texto-suave tabular-nums">{lista.length}</span></p><p className="text-sm text-texto-suave tabular-nums">{soma ? formatarMoeda(soma) : 'sem valor ainda'}</p></div>;
            })}
          </div>
          <div className="lg:grid lg:grid-cols-6 lg:gap-3">{ETAPAS.map((e) => <Coluna key={e} etapa={e} cartoes={daEtapa(e)} ativa={ativa === e} />)}</div>
        </div>
      </div>
      <DragOverlay>{movido && <div className="rotate-2 cursor-grabbing overflow-hidden rounded-cartao border border-borda-campo bg-superficie pb-3 shadow-lg"><Conteudo c={movido} /></div>}</DragOverlay>
      {recusa && (
        <JanelaDialogo titulo={`Mover ${recusa.cartao.nome}`} aoFechar={() => setRecusa(null)}>
          <PainelMover acao={moverPedido} pedidoId={recusa.cartao.id} clienteId={recusa.cartao.clienteId} etapa={recusa.cartao.etapa} recusaInicial={recusa} />
        </JanelaDialogo>
      )}
    </DndContext>
  );
}
