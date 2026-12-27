'use client';

import { useRef, useState } from 'react';
import { ScrollTrigger, gsap, useGSAP } from '@/componentes/apresentacao/gsap';
import { Miniatura } from '@/componentes/movel/Miniatura';
import { Movel3D } from '@/componentes/movel/Movel3D';
import type { PassoDaConversa } from '@/dominio/apresentacao';
import { formatarMoeda } from '@/dominio/formato';
import { ROTULO_CANAL } from '@/dominio/rotulos';

const LARGURA = 3200, PASSO_DAS_GAVETAS = 2;

/** Rolar é ler a conversa: cada trecho marcado muda a cozinha de verdade, com o preço do motor do CRM. */
export function SecaoConversaVira({ passos }: { passos: PassoDaConversa[] }) {
  const alvo = useRef<HTMLElement>(null), preco = useRef<HTMLSpanElement>(null), valor = useRef({ centavos: passos[0]!.preco });
  const [atual, setAtual] = useState(0), [perto, setPerto] = useState(false);
  const passo = passos[atual]!;
  useGSAP(() => {
    ScrollTrigger.create({ trigger: alvo.current, start: 'top 150%', once: true, onEnter: () => setPerto(true) });
    ScrollTrigger.create({ trigger: alvo.current, start: 'top top', end: 'bottom bottom', onUpdate: ({ progress }) => setAtual(Math.min(passos.length - 1, Math.floor(progress * passos.length))) });
  }, { scope: alvo });
  useGSAP(() => {
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(valor.current, { centavos: passo.preco, duration: calmo ? 0 : 0.9, ease: 'power2.out', overwrite: true, onUpdate: () => { preco.current!.textContent = formatarMoeda(Math.round(valor.current.centavos)); } });
  }, { dependencies: [passo.preco] });

  return (
    <section ref={alvo} aria-labelledby="titulo-conversa" className="relative" style={{ height: `${passos.length * 90 + 60}lvh` }}>
      <div className="sticky top-16 grid h-[calc(100dvh-4rem)] grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(24rem,34rem)_1fr] lg:grid-rows-1">
        <div className="relative lg:order-2 [&_canvas]:pointer-events-none">
          {perto ? <Movel3D desenho={passo.desenho} largura={LARGURA} titulo="Cozinha montada pela conversa" portasAbertas={atual === PASSO_DAS_GAVETAS} className="size-full" /> : <Miniatura desenho={passo.desenho} largura={LARGURA} className="size-full" />}
          <p className="absolute top-4 left-4 rounded-cartao bg-superficie px-4 py-2.5 sm:top-6 sm:left-6"><span className="block text-sm text-texto-suave">Preço de venda</span><span ref={preco} className="font-titulo text-2xl font-extrabold tabular-nums sm:text-4xl">{formatarMoeda(passos[0]!.preco)}</span></p>
        </div>
        <div className="flex flex-col justify-center bg-fundo px-5 pt-5 pb-12 sm:px-10 lg:py-10 xl:pl-16">
          <h2 id="titulo-conversa" className="text-[1.7rem] leading-[1.05] font-extrabold tracking-[-0.035em] sm:text-5xl">A conversa vira projeto, já com preço.</h2>
          <ol className="mt-4 grid lg:mt-9 lg:gap-3">
            {passos.map((p, i) => (
              <li key={p.trecho} data-atual={i === atual} className="rounded-cartao border border-borda bg-superficie px-4 py-3 transition-opacity duration-300 max-lg:col-start-1 max-lg:row-start-1 max-lg:data-[atual=false]:invisible lg:px-5 lg:py-4 lg:data-[atual=false]:opacity-60">
                <span className="text-sm text-texto-suave">{ROTULO_CANAL[p.canal]}</span>
                <p className="text-lg lg:text-xl">{p.antes}{i <= atual ? <mark className="trecho-lido px-0.5 font-semibold">{p.trecho}</mark> : p.trecho}{p.depois}</p>
                <p className={`mt-1 font-semibold ${i <= atual ? 'text-completo' : 'text-texto-suave'}`}>{p.efeito}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-texto-suave max-lg:hidden">A loja confere cada campo antes de salvar.</p>
        </div>
      </div>
    </section>
  );
}
