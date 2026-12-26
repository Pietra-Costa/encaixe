'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** Área rolável que vai para o fim sempre que a chave muda, como em uma conversa. */
export function RolagemNoFim({ chave, rotulo, className, children }: { chave: string; rotulo: string; className?: string; children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { area.current?.scrollTo({ top: area.current.scrollHeight }); }, [chave]);
  return <div ref={area} role="region" aria-label={rotulo} tabIndex={0} className={`overflow-y-auto ${className ?? ''}`}>{children}</div>;
}
