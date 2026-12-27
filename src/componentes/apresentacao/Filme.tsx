'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Botao } from '@/componentes/ui/Botao';

/** Toca quando aparece e para quando sai da tela. Quem pausou continua no comando. */
export function Filme({ src, capa, descricao, className = '' }: { src: string; capa: string; descricao: string; className?: string }) {
  const video = useRef<HTMLVideoElement>(null), pausadoPorEscolha = useRef(false);
  const [tocando, setTocando] = useState(false);
  useEffect(() => {
    const v = video.current!;
    pausadoPorEscolha.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vista = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) v.pause(); else if (!pausadoPorEscolha.current) v.play().catch(() => {});
    }, { threshold: 0.45 });
    vista.observe(v);
    return () => vista.disconnect();
  }, []);
  function trocar() {
    const v = video.current!;
    pausadoPorEscolha.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  }
  return (
    <div className={`relative overflow-hidden bg-inverso ${className}`}>
      <video ref={video} src={src} poster={capa} aria-label={descricao} muted loop playsInline preload="metadata" onPlay={() => setTocando(true)} onPause={() => setTocando(false)} className="size-full object-cover" />
      <Botao variante="secundario" tamanho="compacto" onClick={trocar} className="absolute top-3 right-3 sm:top-5 sm:right-5">
        {tocando ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}{tocando ? 'Pausar filme' : 'Ver filme'}
      </Botao>
    </div>
  );
}
