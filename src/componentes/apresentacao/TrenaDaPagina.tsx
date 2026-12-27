'use client';

import { useRef } from 'react';
import { ScrollTrigger, useGSAP } from './gsap';

const COZINHA_DA_ANA = 3.2;

/** A trena puxa conforme a página anda e termina na largura da cozinha da Ana. */
export function TrenaDaPagina() {
  const alvo = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const medida = alvo.current!.querySelector('output')!;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: ({ progress }) => {
        alvo.current!.style.setProperty('--puxada', String(progress));
        medida.textContent = `${(progress * COZINHA_DA_ANA).toFixed(2).replace('.', ',')} m`;
      },
    });
  }, { scope: alvo });
  return (
    <div ref={alvo} aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-7 pr-20">
      <div className="relative h-full w-[calc(var(--puxada,0)*100%)] min-w-3 bg-marca text-texto">
        <div className="regua absolute inset-0 rotate-180" />
        <output className="absolute top-0 left-full flex h-full items-center rounded-r-controle bg-inverso px-2.5 text-sm font-semibold whitespace-nowrap text-sobre-inverso tabular-nums">0,00 m</output>
      </div>
    </div>
  );
}
