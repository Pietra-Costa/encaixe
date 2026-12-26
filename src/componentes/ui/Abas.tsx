'use client';

import { cva } from 'class-variance-authority';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

const estiloAba = cva('min-h-11 flex-1 cursor-pointer rounded-controle px-4 font-semibold transition-colors', {
  variants: { ativa: { true: 'bg-inverso text-sobre-inverso', false: 'text-texto-suave hover:text-texto' } },
});
type Aba = { id: string; nome: string; conteudo: ReactNode };

/** Mostra um conteúdo por vez. O que foi preenchido na outra aba continua lá. Com uma aba só, não há o que escolher. */
export function Abas({ rotulo, abas }: { rotulo: string; abas: Aba[] }) {
  const base = useId(), [escolhida, setEscolhida] = useState(abas[0]?.id), botoes = useRef<(HTMLButtonElement | null)[]>([]);
  const ativa = abas.find((a) => a.id === escolhida) ?? abas[0];
  if (abas.length < 2) return ativa?.conteudo;
  function andar(e: KeyboardEvent, i: number) {
    const para = { ArrowRight: (i + 1) % abas.length, ArrowLeft: (i - 1 + abas.length) % abas.length, Home: 0, End: abas.length - 1 }[e.key];
    if (para === undefined) return;
    e.preventDefault();
    setEscolhida(abas[para]!.id);
    botoes.current[para]?.focus();
  }
  return (
    <div>
      <div role="tablist" aria-label={rotulo} className="flex gap-1 rounded-cartao bg-superficie-suave p-1">
        {abas.map((a, i) => (
          <button key={a.id} ref={(b) => { botoes.current[i] = b; }} type="button" role="tab" id={`${base}-${a.id}`} aria-selected={a === ativa} aria-controls={`${base}-${a.id}-painel`} tabIndex={a === ativa ? 0 : -1} onClick={() => setEscolhida(a.id)} onKeyDown={(e) => andar(e, i)} className={estiloAba({ ativa: a === ativa })}>{a.nome}</button>
        ))}
      </div>
      {abas.map((a) => <div key={a.id} role="tabpanel" id={`${base}-${a.id}-painel`} aria-labelledby={`${base}-${a.id}`} hidden={a !== ativa} className="pt-5">{a.conteudo}</div>)}
    </div>
  );
}
