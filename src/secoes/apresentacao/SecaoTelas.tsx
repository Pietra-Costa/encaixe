'use client';

import { cva } from 'class-variance-authority';
import Image from 'next/image';
import { useRef } from 'react';
import { COM_MOVIMENTO, gsap, useGSAP } from '@/componentes/apresentacao/gsap';

const estiloFicha = cva('grid overflow-hidden rounded-cartao border lg:grid-cols-[1fr_min(74%,calc((100dvh-12rem)*1.6))]', {
  variants: { tom: { claro: 'border-borda bg-superficie', amarelo: 'border-marca bg-marca', verde: 'border-completo bg-completo text-sobre-estado [&_h3]:text-sobre-estado', escuro: 'border-inverso bg-inverso text-sobre-inverso [&_h3]:text-sobre-inverso' } },
});
const TELAS = [
  { id: 'atendimento', tom: 'claro', titulo: 'Quem está esperando', texto: 'O cliente fala por três canais e continua sendo uma pessoa só. O tempo de espera fica ao lado do nome.', alt: 'Tela de atendimento com a fila de espera e a conversa de um cliente' },
  { id: 'painel', tom: 'amarelo', titulo: 'O que fazer agora', texto: 'Ações de hoje, atrasos, valor em aberto e conversão. A equipe abre o CRM e já sabe por onde começar.', alt: 'Painel com as ações do dia, os números da loja e os projetos em andamento' },
  { id: 'funil', tom: 'verde', titulo: 'Em que pé está cada venda', texto: 'Seis etapas, do primeiro oi ao fechado. Se falta uma medida para avançar, o cartão diz qual é.', alt: 'Funil com seis colunas e os pedidos em cada etapa' },
  { id: 'materiais', tom: 'escuro', titulo: 'O que precisa ser comprado', texto: 'O projeto aprovado reserva chapas e ferragens. Quando falta, o pedido de compra já sai pronto.', alt: 'Tela de materiais com o estoque e o que falta comprar' },
] as const;

/** Fichas que se empilham como chapas na bancada. O empilhar é CSS; o GSAP só recua a de baixo. */
export function SecaoTelas() {
  const alvo = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(`${COM_MOVIMENTO} and (min-width: 1024px)`, () => {
      const lugares = gsap.utils.toArray<HTMLElement>('[data-parte=lugar]');
      lugares.slice(0, -1).forEach((lugar, i) => {
        gsap.to(lugar.firstElementChild, { scale: 0.93 + i * 0.015, ease: 'none', scrollTrigger: { trigger: lugares[i + 1], start: 'top bottom', end: 'top 20%', scrub: true } });
      });
    });
  }, { scope: alvo });
  return (
    <section ref={alvo} aria-labelledby="titulo-telas" className="bg-superficie-suave px-5 py-20 sm:px-10 lg:py-32 xl:px-16">
      <h2 id="titulo-telas" className="max-w-4xl text-4xl leading-[1.03] font-extrabold tracking-[-0.035em] sm:text-6xl">Da primeira mensagem à montagem, no mesmo lugar.</h2>
      <ul className="mt-12 grid gap-6 lg:mt-20 lg:gap-24">
        {TELAS.map(({ id, tom, titulo, texto, alt }, i) => (
          <li key={id} data-parte="lugar" className="lg:sticky" style={{ top: `${5.5 + i * 0.9}rem` }}>
            <article className={estiloFicha({ tom })}>
              <div className="flex flex-col justify-end p-6 sm:p-8">
                <h3 className="text-3xl leading-tight font-extrabold tracking-[-0.03em] xl:text-4xl">{titulo}</h3>
                <p className="mt-3 text-lg">{texto}</p>
              </div>
              <div className="relative aspect-[8/5] overflow-hidden rounded-tl-cartao max-lg:ml-6 lg:mt-8">
                <Image src={`/apresentacao/${id}.webp`} alt={alt} fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover object-left-top" />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
