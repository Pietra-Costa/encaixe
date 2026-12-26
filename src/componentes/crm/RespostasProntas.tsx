'use client';

import { useId, useState } from 'react';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Botao } from '@/componentes/ui/Botao';

/** Texto livre com atalhos que preenchem o campo. */
export function RespostasProntas({ opcoes }: { opcoes: string[] }) {
  const [texto, setTexto] = useState('');
  const titulo = useId();
  return (
    <>
      <div role="group" aria-labelledby={titulo}>
        <p id={titulo} className="mb-2 font-semibold">Respostas prontas</p>
        <div className="flex flex-wrap gap-2">
          {opcoes.map((o) => <Botao key={o} variante="secundario" tamanho="compacto" onClick={() => setTexto(o)} className="text-left">{o}</Botao>)}
        </div>
      </div>
      <AreaTexto rotulo="Mensagem do cliente" name="texto" required rows={3} maxLength={4000} value={texto} onChange={(e) => setTexto(e.target.value)} />
    </>
  );
}
