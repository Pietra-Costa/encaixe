'use client';

import { useRef } from 'react';
import { COM_MOVIMENTO, gsap, useGSAP } from '@/componentes/apresentacao/gsap';

const DORES = [
  { antes: 'Cadê a mensagem daquele cliente?', depois: 'Uma conversa por cliente', como: 'WhatsApp, Instagram, Facebook, e-mail e ligação na mesma fila. Quem espera há mais tempo aparece primeiro.' },
  { antes: 'Esqueci de ligar de volta.', depois: 'O dia já começa em ordem', como: 'Cada pedido tem uma próxima ação com data. O painel mostra o que é para hoje e o que atrasou.' },
  { antes: 'Achei caro, vou pensar.', depois: 'O projeto cabe no bolso', como: 'A loja puxa a trena até o valor do cliente. O móvel se ajusta e a margem mínima fica protegida.' },
  { antes: 'Acabou a chapa. E agora?', depois: 'A compra sai do projeto', como: 'O que foi vendido vira lista de material. O CRM avisa o que falta antes da montagem.' },
];

/** O lápis vermelho risca a frase antiga e a resposta aparece no lugar. */
export function SecaoDores() {
  const alvo = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(COM_MOVIMENTO, () => {
      gsap.utils.toArray<HTMLElement>('[data-parte=dor]').forEach((dor) => {
        gsap.timeline({ scrollTrigger: { trigger: dor, start: 'top 78%', end: 'top 38%', scrub: 0.5 } })
          .fromTo(dor.querySelector('[data-parte=frase]'), { '--traco': 0 }, { '--traco': 1, ease: 'none', duration: 1 })
          .from(dor.querySelector('[data-parte=resposta]'), { x: 80, autoAlpha: 0, ease: 'power2.out', duration: 0.8 }, 0.45);
      });
    });
  }, { scope: alvo });
  return (
    <section ref={alvo} aria-labelledby="titulo-dores" className="px-5 py-20 sm:px-10 lg:py-32 xl:px-16">
      <h2 id="titulo-dores" className="max-w-3xl text-4xl leading-[1.03] font-extrabold tracking-[-0.035em] sm:text-6xl">Frases que a loja para de dizer.</h2>
      <ul className="mt-12 lg:mt-20">
        {DORES.map(({ antes, depois, como }) => (
          <li key={antes} data-parte="dor" className="grid gap-5 border-t border-borda py-9 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-14">
            <p className="font-titulo text-3xl leading-tight font-bold tracking-[-0.03em] text-texto-suave sm:text-5xl"><s data-parte="frase" className="riscado no-underline">{antes}</s></p>
            <div data-parte="resposta">
              <h3 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl"><span className="bg-marca box-decoration-clone px-1.5">{depois}</span></h3>
              <p className="mt-3 max-w-lg text-lg">{como}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
