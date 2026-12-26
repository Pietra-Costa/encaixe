'use client';

import { useState } from 'react';
import { Botao } from '@/componentes/ui/Botao';
import type { Desenho, Modulo } from '@/esquemas/espaco';
import { Movel3D } from './Movel3D';
import { Vista2D } from './Vista2D';

type Props = { desenho: Desenho; largura: number; altura: number; titulo: string; montagem?: number; aoMover?: (modulos: Modulo[]) => void; className?: string };

/** O mesmo projeto em 3D e em 2D. O 3D continua montado por trás, para voltar na hora. */
export function VisorProjeto({ desenho, largura, altura, titulo, montagem, aoMover, className = '' }: Props) {
  const [em2d, setEm2d] = useState(false);
  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <div className={em2d ? 'hidden' : 'size-full'}><Movel3D desenho={desenho} largura={largura} titulo={titulo} montagem={montagem} className="size-full" /></div>
      {em2d && <Vista2D desenho={desenho} largura={largura} altura={altura} titulo={titulo} aoMover={aoMover} className="size-full overflow-y-auto pt-16!" />}
      <div role="group" aria-label="Como ver o projeto" className="absolute top-3 left-3 z-10 flex gap-1.5">
        <Botao tamanho="compacto" variante={em2d ? 'secundario' : 'principal'} aria-pressed={!em2d} onClick={() => setEm2d(false)}>3D</Botao>
        <Botao tamanho="compacto" variante={em2d ? 'principal' : 'secundario'} aria-pressed={em2d} onClick={() => setEm2d(true)}>{aoMover ? '2D e arrastar' : '2D com medidas'}</Botao>
      </div>
    </div>
  );
}
