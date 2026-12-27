'use client';

import { useRef } from 'react';
import { Filme } from '@/componentes/apresentacao/Filme';
import { COM_MOVIMENTO, gsap, useGSAP } from '@/componentes/apresentacao/gsap';

const DESCRICAO = 'Filme sem som, de 25 segundos. Terça, 19h42: uma cliente pergunta o preço de uma cozinha. Outras mensagens caem em cima da dela. Três dias depois, ninguém respondeu e ela avisa que fechou com outra loja. No fim, as mensagens se organizam e surge a marca Encaixe.';

/** A dor contada em 25 segundos. O quadro cresce até tomar a largura da tela. */
export function SecaoFilme() {
  const alvo = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(COM_MOVIMENTO, () => {
      gsap.from('[data-parte=quadro]', { scale: 0.72, borderRadius: '2rem', ease: 'none', scrollTrigger: { trigger: '[data-parte=quadro]', start: 'top 95%', end: 'top 12%', scrub: 0.5 } });
    });
  }, { scope: alvo });
  return (
    <section ref={alvo} id="filme" aria-labelledby="titulo-filme" className="scroll-mt-16 overflow-hidden bg-inverso pt-20 text-sobre-inverso lg:pt-32">
      <div className="px-5 sm:px-10 xl:px-16">
        <h2 id="titulo-filme" className="max-w-4xl text-4xl leading-[1.03] font-extrabold tracking-[-0.035em] text-sobre-inverso sm:text-6xl">A loja faz móvel sob medida. A conversa fica espalhada.</h2>
        <p className="mt-5 max-w-2xl text-lg sm:text-xl">Veja o que acontece com um pedido numa semana comum de loja.</p>
      </div>
      <div data-parte="quadro" className="mt-12 overflow-hidden lg:mt-16">
        <Filme src="/apresentacao/filme.mp4" capa="/apresentacao/filme-capa.webp" descricao={DESCRICAO} className="aspect-video max-h-[calc(100dvh-4rem)] w-full" />
      </div>
    </section>
  );
}
