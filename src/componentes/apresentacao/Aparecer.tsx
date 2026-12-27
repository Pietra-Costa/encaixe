'use client';

import { useRef, type ReactNode } from 'react';
import { COM_MOVIMENTO, gsap, useGSAP } from './gsap';

/** Os filhos diretos sobem um depois do outro quando entram na tela. */
export function Aparecer({ children, className }: { children: ReactNode; className?: string }) {
  const alvo = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(COM_MOVIMENTO, () => {
      gsap.from(alvo.current!.children, { y: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: alvo.current, start: 'top 82%' } });
    });
  }, { scope: alvo });
  return <div ref={alvo} className={className}>{children}</div>;
}
