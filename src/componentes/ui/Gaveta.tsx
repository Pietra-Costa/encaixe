'use client';

import { PanelRight, X } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Botao } from './Botao';

// O mesmo ponto do `xl` das classes abaixo.
const TELA_LARGA = '(min-width: 80rem)';
const ouvirTela = (avisar: () => void) => { const tela = matchMedia(TELA_LARGA); tela.addEventListener('change', avisar); return () => tela.removeEventListener('change', avisar); };

const Contexto = createContext({ aberta: true, escolhida: false, trocar: () => {}, fechar: () => {} });

/** Um painel à direita. Em tela larga começa aberto e divide o espaço; nas menores começa fechado, porque cobre o conteúdo. */
export function Gaveta({ children }: { children: ReactNode }) {
  const [escolha, setAberta] = useState<boolean | null>(null), larga = useSyncExternalStore(ouvirTela, () => matchMedia(TELA_LARGA).matches, () => true), aberta = escolha ?? larga;
  return <Contexto value={{ aberta, escolhida: escolha !== null, trocar: () => setAberta(!aberta), fechar: () => setAberta(false) }}>{children}</Contexto>;
}
export function BotaoGaveta({ rotulo }: { rotulo: string }) {
  const { aberta, trocar } = useContext(Contexto);
  return <Botao variante={aberta ? 'escolhido' : 'secundario'} tamanho="compacto" aria-expanded={aberta} aria-label={rotulo} title={rotulo} onClick={trocar}><PanelRight aria-hidden className="size-5" /><span className="hidden sm:inline">{rotulo}</span></Botao>;
}
export function ConteudoGaveta({ titulo, children }: { titulo: string; children: ReactNode }) {
  const { aberta, escolhida, fechar } = useContext(Contexto), painel = useRef<HTMLElement>(null);
  useEffect(() => { if (aberta && escolhida) painel.current?.focus(); }, [aberta, escolhida]);
  if (!aberta) return null;
  // Antes de o navegador dizer a largura, a tela pequena não pode piscar com o painel por cima.
  const soEmTelaLarga = escolhida ? '' : 'max-xl:hidden';
  return (
    <>
      <div aria-hidden onClick={fechar} className={`fixed inset-0 z-30 bg-inverso/40 xl:hidden ${soEmTelaLarga}`} />
      <aside ref={painel} tabIndex={-1} aria-label={titulo} onKeyDown={(e) => { if (e.key === 'Escape' && !(e.target as HTMLElement).closest('dialog')) fechar(); }} className={`fixed inset-y-0 right-0 z-40 flex w-[min(23rem,100vw)] flex-col border-l border-borda bg-superficie outline-none xl:static xl:z-auto xl:w-80 ${soEmTelaLarga}`}>
        <div className="flex h-16 shrink-0 items-center justify-between pr-3 pl-5"><h2 className="text-lg font-bold">{titulo}</h2><Botao variante="discreto" tamanho="icone" aria-label={`Fechar ${titulo.toLowerCase()}`} onClick={fechar}><X aria-hidden className="size-5" /></Botao></div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
      </aside>
    </>
  );
}
