'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Botao } from '@/componentes/ui/Botao';
import { JanelaDialogo } from '@/componentes/ui/Dialogo';

/** RN-87: enquanto houver mudança sem salvar, sair por um link pergunta antes. Fechar ou recarregar a aba usa o aviso do navegador. */
export function SaidaSemSalvar({ ativo, aoSalvar }: { ativo: boolean; aoSalvar?: (destino: string) => void }) {
  const router = useRouter(), [destino, setDestino] = useState<string | null>(null);
  useEffect(() => {
    if (!ativo) return;
    const segurarAba = (e: BeforeUnloadEvent) => e.preventDefault();
    const segurarLink = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null;
      if (!link?.href || link.target === '_blank' || link.origin !== location.origin || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      setDestino(link.pathname + link.search);
    };
    window.addEventListener('beforeunload', segurarAba);
    document.addEventListener('click', segurarLink, true);
    return () => { window.removeEventListener('beforeunload', segurarAba); document.removeEventListener('click', segurarLink, true); };
  }, [ativo]);

  if (!destino) return null;
  const fechar = () => setDestino(null);
  return (
    <JanelaDialogo titulo="Sair sem salvar?" aoFechar={fechar}>
      <p>O que você mudou aqui ainda não foi salvo.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {aoSalvar ? <Botao onClick={() => { fechar(); aoSalvar(destino); }}>Salvar e sair</Botao> : <Botao onClick={fechar}>Continuar aqui</Botao>}
        <Botao variante="secundario" onClick={() => { fechar(); router.push(destino); }}>Sair sem salvar</Botao>
      </div>
    </JanelaDialogo>
  );
}
