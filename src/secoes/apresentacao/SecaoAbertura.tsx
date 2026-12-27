'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { COM_MOVIMENTO, gsap, useGSAP } from '@/componentes/apresentacao/gsap';
import { BotaoLink } from '@/componentes/ui/Botao';

const RECADOS = [
  { canal: 'Instagram', texto: 'Quanto fica uma cozinha de 3,20 m?', lugar: 'left-0 top-[12%] -rotate-3' },
  { canal: 'WhatsApp', texto: 'Queria muito uma ilha', lugar: 'right-0 top-[30%] rotate-2' },
  { canal: 'E-mail', texto: 'Tenho uns 15 mil', lugar: 'left-[6%] bottom-[14%] rotate-3' },
];

/** A cozinha começa dentro da peça do logo. Ao rolar, os recados entram nela e a peça vira a tela toda. */
export function SecaoAbertura() {
  const alvo = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(COM_MOVIMENTO, () => {
      const parte = (nome: string) => gsap.utils.toArray<HTMLElement>(`[data-parte=${nome}]`, alvo.current);
      gsap.from(parte('linha'), { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.09 });
      gsap.from(parte('apoio'), { y: 24, autoAlpha: 0, duration: 0.8, delay: 0.45, ease: 'power3.out' });
      gsap.from(parte('recado'), { scale: 0.6, autoAlpha: 0, duration: 0.7, delay: 0.7, stagger: 0.16, ease: 'back.out(1.7)', clearProps: 'visibility,opacity' });

      const palco = parte('palco')[0]!, moldura = parte('moldura')[0]!;
      const ateOCentro = (eixo: 'x' | 'y') => (_: number, el: HTMLElement) => {
        const m = moldura.getBoundingClientRect(), r = el.parentElement!.getBoundingClientRect();
        return eixo === 'x' ? m.left + m.width / 2 - (r.left + r.width / 2) : m.top + m.height / 2 - (r.top + r.height / 2);
      };
      const folga = (lado: 'top' | 'left' | 'right' | 'bottom') => () => {
        const m = moldura.getBoundingClientRect(), p = palco.getBoundingClientRect();
        return lado === 'top' || lado === 'left' ? p[lado] - m[lado] : m[lado] - p[lado];
      };
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: alvo.current, start: 'top top+=64', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
        .to(parte('voo'), { x: ateOCentro('x'), y: ateOCentro('y'), scale: 0.15, autoAlpha: 0, stagger: 0.07, duration: 0.42, ease: 'power2.in' }, 0)
        .to(parte('texto'), { autoAlpha: 0, y: -60, duration: 0.3 }, 0.12)
        .to(parte('peca'), { '--dente': '0rem', top: folga('top'), left: folga('left'), right: folga('right'), bottom: folga('bottom'), duration: 0.6, ease: 'power2.inOut' }, 0.24)
        .fromTo(parte('foto'), { scale: 1.12 }, { scale: 1, duration: 0.6 }, 0.24)
        .fromTo(parte('legenda'), { yPercent: 100 }, { yPercent: 0, duration: 0.22, ease: 'power2.out' }, 0.72)
        .to({}, { duration: 0.12 });
    });
  }, { scope: alvo });

  return (
    <section ref={alvo} className="relative motion-safe:h-[260lvh]">
      <div data-parte="palco" className="relative overflow-hidden motion-safe:sticky motion-safe:top-16 motion-safe:h-[calc(100dvh-4rem)]">
        <div className="grid h-full grid-rows-[auto_minmax(16rem,1fr)] gap-6 px-5 pt-8 pb-12 sm:px-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:grid-rows-1 lg:items-center lg:gap-12 lg:py-10 xl:px-16">
          <div data-parte="texto">
            <h1 className="text-[clamp(2.1rem,10.5vw,3.5rem)] lg:text-[clamp(3rem,5.4vw,6.25rem)] leading-[0.98] font-extrabold tracking-[-0.045em]">
              {['Nenhum pedido', 'se perde', 'na conversa.'].map((l) => <span key={l} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-parte="linha" className="block">{l}</span></span>)}
            </h1>
            <div data-parte="apoio">
              <p className="mt-5 max-w-xl text-lg sm:text-xl lg:mt-7">O Encaixe é o CRM da loja de móveis planejados. Ele junta as conversas, mostra o que fazer hoje e transforma a mensagem do cliente em projeto e proposta.</p>
              <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
                <BotaoLink href="#entrar" tamanho="grande">Testar agora</BotaoLink>
                <BotaoLink href="#filme" variante="secundario" tamanho="grande">Ver o filme</BotaoLink>
              </div>
            </div>
          </div>
          <div data-parte="moldura" className="relative min-h-0 lg:h-[78%]">
            <div data-parte="peca" className="peca-logo absolute inset-y-0 left-0 right-(--dente-peca) z-10 overflow-hidden">
              <Image data-parte="foto" src="/cozinha-ana.webp" alt="Cozinha verde em 3D com ilha, montada no Encaixe a partir da conversa do cliente" fill priority sizes="100vw" className="object-cover object-[52%_40%]" />
            </div>
            <div aria-hidden className="peca-logo-par absolute inset-y-0 right-0 bg-inverso" />
            <ul className="relative z-20 h-full max-lg:hidden">
              {RECADOS.map(({ canal, texto, lugar }) => (
                <li key={canal} className={`absolute max-w-68 ${lugar}`}>
                  <div data-parte="voo"><div data-parte="recado" className="rounded-cartao rounded-bl-none border border-borda bg-superficie px-4 py-2.5"><span className="block text-sm text-texto-suave">{canal}</span><span className="font-semibold">{texto}</span></div></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p data-parte="legenda" className="bg-marca px-5 pt-6 pb-13 font-titulo text-2xl leading-tight font-bold tracking-[-0.02em] sm:px-10 sm:text-4xl motion-safe:absolute motion-safe:inset-x-0 motion-safe:bottom-0 motion-safe:z-20 xl:px-16">Três recados em três canais. Uma cozinha.</p>
      </div>
    </section>
  );
}
