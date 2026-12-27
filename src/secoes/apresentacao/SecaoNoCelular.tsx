'use client';

import { CircleCheck } from 'lucide-react';
import Image from 'next/image';
import { useRef } from 'react';
import { Aparecer } from '@/componentes/apresentacao/Aparecer';
import { COM_MOVIMENTO, gsap, useGSAP } from '@/componentes/apresentacao/gsap';

const ALTURA = 5498;

/** A proposta da Ana corre dentro do aparelho junto com a rolagem. */
export function SecaoNoCelular() {
  const alvo = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(COM_MOVIMENTO, () => {
      const parte = (n: string) => alvo.current!.querySelector<HTMLElement>(`[data-parte=${n}]`)!;
      gsap.timeline({ scrollTrigger: { trigger: alvo.current, start: 'top top+=64', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
        .to(parte('proposta'), { y: () => parte('visor').clientHeight - parte('proposta').offsetHeight, ease: 'none', duration: 1 })
        .from(parte('aviso'), { y: 40, scale: 0.8, autoAlpha: 0, ease: 'back.out(1.8)', duration: 0.12 }, 0.95);
    });
  }, { scope: alvo });
  return (
    <section ref={alvo} aria-labelledby="titulo-celular" className="relative bg-completo text-sobre-estado motion-safe:h-[320lvh]">
      <div className="grid items-center gap-8 overflow-hidden px-5 py-10 sm:px-10 motion-safe:sticky motion-safe:top-16 motion-safe:h-[calc(100dvh-4rem)] max-lg:grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[1.1fr_1fr] lg:gap-16 xl:px-16">
        <Aparecer>
          <h2 id="titulo-celular" className="max-w-2xl text-4xl leading-[1.03] font-extrabold tracking-[-0.035em] text-sobre-estado sm:text-6xl">O cliente decide pelo celular.</h2>
          <p className="mt-5 max-w-xl text-lg sm:text-xl max-lg:hidden">Ele abre um link, sem cadastro. Gira o móvel, compara as opções, vê para onde vai cada valor e aprova.</p>
          <p className="mt-4 max-w-xl text-lg sm:text-xl">A proposta sai com as cores da loja, e o funil se atualiza sozinho.</p>
        </Aparecer>
        <div className="relative mx-auto h-full min-h-0 max-w-full motion-reduce:h-[40rem]">
          <div data-parte="visor" className="relative mx-auto aspect-[9/18.5] h-full max-h-[46rem] overflow-hidden rounded-[2.4rem] border-[10px] border-inverso bg-superficie">
            <Image data-parte="proposta" src="/apresentacao/proposta.webp" alt="Proposta da Ana com duas opções, a cozinha em 3D, a lista de materiais e o botão de aprovar" width={780} height={ALTURA} sizes="22rem" className="h-auto w-full max-w-none" />
          </div>
          <p data-parte="aviso" className="absolute right-0 bottom-10 flex items-center gap-2 rounded-cartao bg-marca px-4 py-3 font-semibold whitespace-nowrap text-texto lg:-right-16"><CircleCheck aria-hidden className="size-5" />Ana aprovou a proposta</p>
        </div>
      </div>
    </section>
  );
}
