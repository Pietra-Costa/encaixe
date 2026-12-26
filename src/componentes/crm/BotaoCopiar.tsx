'use client';

import { useState } from 'react';
import { Botao } from '@/componentes/ui/Botao';

export function BotaoCopiar({ caminho, texto = 'Copiar link' }: { caminho: string; texto?: string }) {
  const [estado, setEstado] = useState<'pronto' | 'copiado' | 'falhou'>('pronto');
  const endereco = () => new URL(caminho, location.origin).href;
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Botao variante="secundario" tamanho="compacto" onClick={async () => { try { await navigator.clipboard.writeText(endereco()); setEstado('copiado'); setTimeout(() => setEstado('pronto'), 2500); } catch { setEstado('falhou'); } }}>{estado === 'copiado' ? 'Link copiado' : texto}</Botao>
      {estado === 'falhou' && <input readOnly aria-label="Link da proposta" value={endereco()} onFocus={(e) => e.target.select()} className="min-h-10 rounded-controle border border-borda-campo px-2 text-sm" />}
    </span>
  );
}
