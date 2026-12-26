'use client';

import { PanelRight, X } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Botao } from './Botao';

const Contexto = createContext({ aberta: false, trocar: () => {}, fechar: () => {} });

/** Um painel à direita que começa fechado. Em tela larga ele divide o espaço; nas menores, cobre o conteúdo. */
export function Gaveta({ children }: { children: ReactNode }) {
  const [aberta, setAberta] = useState(false);
  return <Contexto value={{ aberta, trocar: () => setAberta(!aberta), fechar: () => setAberta(false) }}>{children}</Contexto>;
}
export function BotaoGaveta({ rotulo }: { rotulo: string }) {
  const { aberta, trocar } = useContext(Contexto);
  return <Botao variante={aberta ? 'escolhido' : 'secundario'} tamanho="compacto" aria-expanded={aberta} aria-label={rotulo} title={rotulo} onClick={trocar}><PanelRight aria-hidden className="size-5" /><span className="hidden sm:inline">{rotulo}</span></Botao>;
}
export function ConteudoGaveta({ titulo, children }: { titulo: string; children: ReactNode }) {
  const { aberta, fechar } = useContext(Contexto), painel = useRef<HTMLElement>(null);
  useEffect(() => { if (aberta) painel.current?.focus(); }, [aberta]);
  if (!aberta) return null;
  return (
    <>
      <div aria-hidden onClick={fechar} className="fixed inset-0 z-30 bg-inverso/40 xl:hidden" />
      <aside ref={painel} tabIndex={-1} aria-label={titulo} onKeyDown={(e) => { if (e.key === 'Escape' && !(e.target as HTMLElement).closest('dialog')) fechar(); }} className="fixed inset-y-0 right-0 z-40 flex w-[min(23rem,100vw)] flex-col border-l border-borda bg-superficie outline-none xl:static xl:z-auto xl:w-80">
        <div className="flex h-16 shrink-0 items-center justify-between pr-3 pl-5"><h2 className="text-lg font-bold">{titulo}</h2><Botao variante="discreto" tamanho="icone" aria-label={`Fechar ${titulo.toLowerCase()}`} onClick={fechar}><X aria-hidden className="size-5" /></Botao></div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
      </aside>
    </>
  );
}
