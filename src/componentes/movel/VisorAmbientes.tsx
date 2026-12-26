'use client';

import { useState } from 'react';
import { Botao } from '@/componentes/ui/Botao';
import type { Desenho } from '@/esquemas/espaco';
import { Movel3D } from './Movel3D';

export type AmbienteVisivel = { id: string; nome: string; largura: number; desenho: Desenho };

/** Uma cena 3D por tela: com vários ambientes, a pessoa escolhe qual ver. */
export function VisorAmbientes({ ambientes, className = '' }: { ambientes: AmbienteVisivel[]; className?: string }) {
  const [i, setI] = useState(0), a = ambientes[i] ?? ambientes[0];
  if (!a) return null;
  return (
    <div className="flex h-full flex-col gap-2">
      <Movel3D desenho={a.desenho} largura={a.largura} titulo={a.nome} className={`grow ${className}`} />
      {ambientes.length > 1 && (
        <div role="group" aria-label="Ambiente" className="flex flex-wrap gap-2 px-3 pb-2">
          {ambientes.map((x, j) => <Botao key={x.id} tamanho="compacto" variante={x === a ? 'principal' : 'secundario'} aria-pressed={x === a} onClick={() => setI(j)}>{x.nome}</Botao>)}
        </div>
      )}
    </div>
  );
}
