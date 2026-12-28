'use client';

import { useEffect } from 'react';

/** Depois de enviar ou aprovar, a página troca de conteúdo no mesmo endereço. Sobe para a confirmação aparecer. */
export function MostrarDoInicio() {
  // Com chaves: alguns navegadores devolvem uma promessa na rolagem, e o React a trataria como limpeza.
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);
  return null;
}
