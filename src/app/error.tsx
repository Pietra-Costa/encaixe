'use client';

import { useEffect } from 'react';
import { Botao, BotaoLink } from '@/componentes/ui/Botao';

export default function AlgoFalhou({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="grid min-h-dvh place-content-center justify-items-start px-6">
      <h1 className="text-4xl font-bold">Não consegui abrir esta tela.</h1>
      <p className="mt-3 text-lg">O que você já salvou continua guardado. Confira a internet e tente de novo.</p>
      <div className="mt-6 flex flex-wrap gap-2"><Botao onClick={retry}>Tentar de novo</Botao><BotaoLink href="/" variante="secundario">Ir para o início</BotaoLink></div>
    </main>
  );
}
