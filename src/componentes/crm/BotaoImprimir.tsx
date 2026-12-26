'use client';

import { Botao } from '@/componentes/ui/Botao';

export function BotaoImprimir() {
  return <Botao variante="discreto" onClick={() => window.print()}>Salvar em PDF ou imprimir</Botao>;
}
