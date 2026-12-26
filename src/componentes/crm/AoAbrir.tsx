'use client';

import { useEffect } from 'react';

/** Roda no navegador de quem abre. Robôs que só leem o link não contam como abertura. */
export function AoAbrir({ acao, token }: { acao: (token: string) => Promise<void>; token: string }) {
  useEffect(() => { acao(token).catch(() => {}); }, [acao, token]);
  return null;
}
