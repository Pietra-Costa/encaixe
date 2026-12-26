'use client';

import { useState, useTransition } from 'react';
import { Botao } from '@/componentes/ui/Botao';
import type { AcaoDeFormulario } from './FormularioAcao';

export function DecisaoDesconto({ acao, pedidoId }: { acao: AcaoDeFormulario; pedidoId: string }) {
  const [erro, setErro] = useState(''), [enviando, iniciar] = useTransition();
  const decidir = (decisao: string) => iniciar(async () => {
    const f = new FormData(); f.set('pedidoId', pedidoId); f.set('decisao', decisao);
    try { const r = await acao(f); setErro(r.ok ? '' : r.erro); } catch { setErro('Não foi possível salvar. Tente de novo.'); }
  });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Botao tamanho="compacto" disabled={enviando} onClick={() => decidir('autorizar')}>Autorizar</Botao>
      <Botao tamanho="compacto" variante="secundario" disabled={enviando} onClick={() => decidir('recusar')}>Recusar</Botao>
      {erro && <p role="alert" className="text-alerta">{erro}</p>}
    </div>
  );
}
