'use client';

import { useEffect, useRef, useState } from 'react';
import { Botao } from '@/componentes/ui/Botao';
import type { Desenho } from '@/esquemas/espaco';
import type { Cena } from '@/movel3d/cena';
import { Miniatura } from './Miniatura';

type Props = { desenho: Desenho; largura: number; titulo: string; className?: string; /** Mudar este valor remonta o móvel peça por peça. */ montagem?: number; /** Abre as portas enquanto a pessoa não escolher pelo botão. */ portasAbertas?: boolean };

/** O móvel em 3D. Enquanto carrega, ou sem WebGL, mostra a miniatura dos mesmos módulos. */
export function Movel3D({ desenho, largura, titulo, className = '', montagem = 0, portasAbertas = false }: Props) {
  const alvo = useRef<HTMLDivElement>(null), cena = useRef<Cena | null>(null), ultimaMontagem = useRef(-1);
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'sem3d'>('carregando');
  const [escolha, setEscolha] = useState<boolean | null>(null), aberto = escolha ?? portasAbertas;

  useEffect(() => {
    let vivo = true;
    import('@/movel3d/cena').then(({ criarCena }) => {
      if (!vivo || !alvo.current) return;
      try { cena.current = criarCena(alvo.current); setEstado('pronto'); } catch { setEstado('sem3d'); }
    }).catch(() => vivo && setEstado('sem3d'));
    return () => { vivo = false; cena.current?.destruir(); cena.current = null; ultimaMontagem.current = -1; };
  }, []);
  useEffect(() => {
    if (estado !== 'pronto') return;
    cena.current?.mostrar(desenho, largura, ultimaMontagem.current !== montagem);
    ultimaMontagem.current = montagem;
  }, [estado, desenho, largura, montagem]);
  useEffect(() => { cena.current?.abrir(aberto); }, [aberto, estado]);

  return (
    <div className={`relative isolate overflow-hidden bg-superficie-suave ${className}`}>
      {estado !== 'pronto' && <Miniatura desenho={desenho} largura={largura} titulo={titulo} centralizada className="absolute inset-0 size-full" />}
      <div ref={alvo} role="img" aria-label={`${titulo}, em 3D. Arraste para girar.`} className="absolute inset-0" />
      {estado === 'pronto' && <Botao variante="secundario" tamanho="compacto" aria-pressed={aberto} onClick={() => setEscolha(!aberto)} className="absolute right-3 bottom-3">{aberto ? 'Fechar portas' : 'Abrir portas'}</Botao>}
      {estado === 'sem3d' && <p className="absolute inset-x-0 bottom-0 bg-superficie px-4 py-2 text-sm">Este aparelho não abre o 3D. Esta é a vista de frente.</p>}
    </div>
  );
}
