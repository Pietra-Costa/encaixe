import type { ComponentProps } from 'react';

function Raiz({ className = '', ...resto }: ComponentProps<'article'>) {
  return <article className={`rounded-cartao border border-borda bg-superficie p-5 ${className}`} {...resto} />;
}
function Titulo({ className = '', ...resto }: ComponentProps<'h3'>) {
  return <h3 className={`text-xl font-bold ${className}`} {...resto} />;
}
function Texto({ className = '', ...resto }: ComponentProps<'p'>) {
  return <p className={`mt-1 text-texto-suave ${className}`} {...resto} />;
}
function Acoes({ className = '', ...resto }: ComponentProps<'div'>) {
  return <div className={`mt-4 flex flex-wrap gap-2 ${className}`} {...resto} />;
}

export const Cartao = Object.assign(Raiz, { Titulo, Texto, Acoes });
