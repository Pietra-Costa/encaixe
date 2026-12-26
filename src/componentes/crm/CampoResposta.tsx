'use client';

import { Sparkles } from 'lucide-react';
import { useRef } from 'react';

/** Campo da conversa: cresce com o texto. Quando há uma sugestão, um toque a coloca no campo, pronta para ajustar. */
export function CampoResposta({ nome, sugestao }: { nome: string; sugestao: string | null }) {
  const campo = useRef<HTMLTextAreaElement>(null);
  function usar() {
    if (!campo.current || !sugestao) return;
    campo.current.value = sugestao;
    campo.current.focus();
  }
  return (
    <>
      {sugestao && (
        <button type="button" onClick={usar} title={sugestao} className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-controle bg-marca-suave px-3 py-2 text-left text-sm">
          <Sparkles aria-hidden className="size-4 shrink-0" /><span className="min-w-0 flex-1 truncate">{sugestao}</span><span className="shrink-0 font-semibold">Usar esta mensagem</span>
        </button>
      )}
      <textarea ref={campo} name="texto" aria-label="Mensagem" required rows={1} maxLength={4000} placeholder={`Escreva para ${nome}`} className="field-sizing-content max-h-48 min-h-11 w-full resize-none bg-transparent px-2 py-2.5 text-base outline-none placeholder:text-texto-suave" />
    </>
  );
}
