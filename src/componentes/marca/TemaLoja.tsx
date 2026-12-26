import type { CSSProperties, ReactNode } from 'react';
import { textoSobre } from '@/dominio/cor';

export type MarcaDaLoja = { nome: string; corPrincipal: string; corApoio: string };

/** Troca os tokens semânticos pelos da loja. Os componentes dentro dele não mudam. */
export function TemaLoja({ marca, children, className }: { marca: MarcaDaLoja; children: ReactNode; className?: string }) {
  const sobre = textoSobre(marca.corPrincipal);
  const tokens = {
    '--acao': marca.corPrincipal,
    '--acao-forte': `color-mix(in oklab, ${marca.corPrincipal} 88%, var(--${sobre === 'branco' ? 'preto' : 'branco'}))`,
    '--sobre-acao': `var(--${sobre})`,
    // Uma cor clara demais some como título, então cai para o grafite.
    '--titulo': sobre === 'branco' ? marca.corPrincipal : 'var(--grafite)',
    '--superficie-suave': marca.corApoio,
  } as CSSProperties;
  return <div style={tokens} className={className}>{children}</div>;
}
