'use client';

import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Botao } from './Botao';

const Fechar = createContext<() => void>(() => {});
/** Fecha o diálogo em volta, se houver um. */
export const useFecharDialogo = () => useContext(Fechar);

export function JanelaDialogo({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const janela = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  useEffect(() => {
    const d = janela.current, antes = document.activeElement;
    d?.showModal();
    return () => {
      d?.close();
      // Ao sair da tela, o navegador perde quem abriu a janela. O foco volta para lá.
      if (antes instanceof HTMLElement && antes.isConnected) antes.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={janela}
      aria-labelledby={idTitulo}
      onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); aoFechar(); } }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(36rem,calc(100vw-1.5rem))] overflow-y-auto rounded-cartao bg-superficie text-base font-normal text-texto backdrop:bg-inverso/60"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-borda bg-superficie py-3 pr-3 pl-5">
        <h2 id={idTitulo} className="text-xl font-bold">{titulo}</h2>
        <Botao variante="discreto" tamanho="compacto" onClick={aoFechar}>Fechar</Botao>
      </div>
      <div className="p-5"><Fechar value={aoFechar}>{children}</Fechar></div>
    </dialog>
  );
}

type PropsDialogo = Pick<ComponentProps<typeof Botao>, 'variante' | 'tamanho' | 'larguraTotal' | 'className'> & { titulo: string; botao: ReactNode; rotuloBotao?: string; children: ReactNode };

/** Botão que abre uma janela. O conteúdo só existe enquanto ela está aberta. */
export function Dialogo({ titulo, botao, rotuloBotao, children, ...estilo }: PropsDialogo) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Botao {...estilo} aria-label={rotuloBotao} aria-haspopup="dialog" onClick={() => setAberto(true)}>{botao}</Botao>
      {aberto && <JanelaDialogo titulo={titulo} aoFechar={() => setAberto(false)}>{children}</JanelaDialogo>}
    </>
  );
}
