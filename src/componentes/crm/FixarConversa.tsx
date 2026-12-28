'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** No computador, a primeira da fila abre sozinha. Fixa quem abriu no endereço: ao responder, a fila muda, mas a conversa não. */
export function FixarConversa({ clienteId }: { clienteId: string }) {
  const router = useRouter();
  useEffect(() => {
    const larga = window.matchMedia('(min-width: 64rem)');
    const fixar = () => { if (larga.matches) router.replace(`/atendimento?cliente=${clienteId}`, { scroll: false }); };
    fixar();
    larga.addEventListener('change', fixar);
    return () => larga.removeEventListener('change', fixar);
  }, [router, clienteId]);
  return null;
}
