'use client';

import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { cva } from 'class-variance-authority';
import Link from 'next/link';
import { useOptimistic, useState, useTransition } from 'react';
import { moverPedido } from '@/app/acoes/atendimento';
import { PainelMover, pedirMudanca, type Recusa } from '@/componentes/crm/PainelMover';
import { SeloProposta } from '@/componentes/crm/Selos';
import { Dialogo, JanelaDialogo } from '@/componentes/ui/Dialogo';
import type { CartaoDoFunil } from '@/dominio/cartao';
import { ROTULO_CANAL, ROTULO_ETAPA } from '@/dominio/rotulos';
import type { Etapa } from '@/esquemas/espaco';

const estiloColuna = cva('flex w-68 shrink-0 snap-start flex-col rounded-cartao p-2.5', {
  variants: { alvo: { true: 'bg-completo-suave outline-2 outline-completo', false: 'bg-superficie-suave' } },
});

function Conteudo({ c }: { c: CartaoDoFunil }) {
  return (
    <>
      <span className="flex justify-between gap-2"><span className="font-semibold">{c.nome}</span><span className="tabular-nums">{c.valor}</span></span>
      <span className="block text-texto-suave">{c.ambientes}, {ROTULO_CANAL[c.canal]}</span>
      {c.proposta !== 'nao_feita' && <span className="mt-1.5 block"><SeloProposta situacao={c.proposta} /></span>}
      {c.acao && <span className={`mt-1.5 block text-sm ${c.acao.atrasada ? 'font-semibold text-alerta' : ''}`}>{c.acao.texto}, {c.acao.atrasada ? `atrasada desde ${c.acao.quando}` : c.acao.quando}</span>}
    </>
  );
}

function Card({ c }: { c: CartaoDoFunil }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: c.id });
  return (
    <li className={`rounded-cartao border border-borda bg-superficie ${isDragging ? 'opacity-40' : ''}`}>
      <div ref={setNodeRef} {...listeners} className="cursor-grab touch-manipulation">
        <Link href={`/atendimento?cliente=${c.clienteId}`} draggable={false} className="block rounded-cartao p-3 pb-1">
          <Conteudo c={c} />
        </Link>
      </div>
      <Dialogo titulo={`Mover ${c.nome}`} botao="Mover" rotuloBotao={`Mover ${c.nome}`} variante="discreto" tamanho="compacto">
        <PainelMover acao={moverPedido} pedidoId={c.id} clienteId={c.clienteId} etapa={c.etapa} />
      </Dialogo>
    </li>
  );
}

function Coluna({ etapa, cartoes }: { etapa: Etapa; cartoes: CartaoDoFunil[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: etapa });
  return (
    <section ref={setNodeRef} aria-label={ROTULO_ETAPA[etapa]} className={estiloColuna({ alvo: isOver })}>
      <h3 className="mb-2 flex justify-between px-1 font-bold">{ROTULO_ETAPA[etapa]} <span className="font-normal tabular-nums">{cartoes.length}</span></h3>
      {cartoes.length === 0 ? <p className="px-1 text-texto-suave">Nenhum pedido aqui.</p> : <ul className="grid gap-2">{cartoes.map((c) => <Card key={c.id} c={c} />)}</ul>}
    </section>
  );
}

export function SecaoFunil({ cartoes }: { cartoes: CartaoDoFunil[] }) {
  const [visiveis, moverNaTela] = useOptimistic(cartoes, (lista, m: { id: string; etapa: Etapa }) => lista.map((c) => (c.id === m.id ? { ...c, etapa: m.etapa } : c)));
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [recusa, setRecusa] = useState<(Recusa & { cartao: CartaoDoFunil }) | null>(null);
  const [, iniciar] = useTransition();
  const sensores = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }));
  const ativo = visiveis.find((c) => c.id === arrastando);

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
      <div role="region" aria-label="Etapas do funil" tabIndex={0} className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {(Object.keys(ROTULO_ETAPA) as Etapa[]).map((e) => <Coluna key={e} etapa={e} cartoes={visiveis.filter((c) => c.etapa === e)} />)}
      </div>
      <DragOverlay>{ativo && <div className="rotate-2 cursor-grabbing rounded-cartao border border-borda-campo bg-superficie p-3 shadow-lg"><Conteudo c={ativo} /></div>}</DragOverlay>
      {recusa && (
        <JanelaDialogo titulo={`Mover ${recusa.cartao.nome}`} aoFechar={() => setRecusa(null)}>
          <PainelMover acao={moverPedido} pedidoId={recusa.cartao.id} clienteId={recusa.cartao.clienteId} etapa={recusa.cartao.etapa} recusaInicial={recusa} />
        </JanelaDialogo>
      )}
    </DndContext>
  );
}
