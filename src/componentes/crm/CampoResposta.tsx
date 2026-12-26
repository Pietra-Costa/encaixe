'use client';

import { useRef } from 'react';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Botao } from '@/componentes/ui/Botao';

/** Campo da conversa. Quando há uma sugestão, um toque a coloca no campo, pronta para ajustar. */
export function CampoResposta({ nome, sugestao, className = '' }: { nome: string; sugestao: string | null; className?: string }) {
  const campo = useRef<HTMLTextAreaElement>(null);
  function usar() {
    if (!campo.current || !sugestao) return;
    campo.current.value = sugestao;
    campo.current.focus();
  }
  return (
    <div className={`grid gap-2 ${className}`}>
      {sugestao && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-controle bg-superficie-suave px-3 py-2.5">
          <div className="min-w-0 flex-1 basis-60"><p className="font-semibold">Hora de voltar a falar com {nome}</p><p className="text-texto-suave">{sugestao}</p></div>
          <Botao variante="secundario" tamanho="compacto" onClick={usar}>Usar esta mensagem</Botao>
        </div>
      )}
      <AreaTexto ref={campo} rotulo="Mensagem" rotuloOculto name="texto" required rows={sugestao ? 3 : 2} maxLength={4000} placeholder={`Escreva para ${nome}`} />
    </div>
  );
}
