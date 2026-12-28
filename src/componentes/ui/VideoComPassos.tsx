'use client';

import { useRef, useState } from 'react';
import { formatarTempo } from '@/dominio/datas';

export type Passo = { inicio: number; titulo: string; texto: string };
type Props = { src: string; capa: string; legendas: string; titulo: string; passos: Passo[] };

/** Vídeo com voz. Cada passo leva ao trecho certo, e o texto serve para quem prefere ler. */
export function VideoComPassos({ src, capa, legendas, titulo, passos }: Props) {
  const video = useRef<HTMLVideoElement>(null), [atual, setAtual] = useState(-1);
  function ir(inicio: number) {
    const v = video.current!;
    v.currentTime = inicio;
    v.play().catch(() => {});
    v.scrollIntoView({ block: 'nearest' });
  }
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <video ref={video} src={src} poster={capa} controls playsInline preload="metadata" aria-label={titulo} onTimeUpdate={(e) => { const t = e.currentTarget.currentTime; setAtual(t ? passos.findLastIndex((p) => p.inicio <= t + 0.05) : -1); }} className="aspect-video w-full scroll-mt-20 rounded-cartao bg-inverso xl:sticky xl:top-6 xl:self-start">
        <track kind="captions" src={legendas} srcLang="pt-BR" label="Português" />
      </video>
      <ol aria-label="Passos do vídeo" className="rounded-cartao border border-borda bg-superficie">
        {passos.map((p, i) => (
          <li key={p.inicio} className="border-b border-borda last:border-0">
            <button type="button" onClick={() => ir(p.inicio)} aria-current={i === atual ? 'step' : undefined} className="block w-full border-l-4 border-transparent px-4 py-3 text-left hover:bg-superficie-suave aria-[current=step]:border-marca aria-[current=step]:bg-marca-suave">
              <span className="flex items-baseline justify-between gap-3 font-semibold">{p.titulo}<span className="font-normal text-texto-suave tabular-nums">{formatarTempo(p.inicio)}</span></span>
              <span className="mt-0.5 block text-sm text-texto-suave">{p.texto}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
