import { cva, type VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import type { ComponentProps } from 'react';

const estiloBotao = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-controle border text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55',
  {
    variants: {
      variante: {
        principal: 'border-acao bg-acao text-sobre-acao enabled:hover:border-acao-forte enabled:hover:bg-acao-forte',
        escolhido: 'border-inverso bg-inverso text-sobre-inverso hover:bg-inverso-suave',
        secundario: 'border-borda bg-superficie text-texto hover:bg-superficie-suave',
        discreto: 'border-transparent bg-transparent text-texto hover:bg-superficie-suave',
        perigo: 'border-alerta bg-alerta text-sobre-estado enabled:hover:opacity-90',
      },
      tamanho: {
        icone: 'size-10',
        compacto: 'min-h-10 px-3 text-sm',
        normal: 'min-h-11 px-4 text-base',
        grande: 'min-h-13 px-6 text-lg',
      },
      larguraTotal: { true: 'w-full' },
    },
    defaultVariants: { variante: 'principal', tamanho: 'normal' },
  },
);

type Estilo = VariantProps<typeof estiloBotao>;
type PropsBotao = ComponentProps<'button'> & Estilo & { carregando?: boolean };

export function Botao({ variante, tamanho, larguraTotal, carregando = false, disabled, className, children, type = 'button', ...resto }: PropsBotao) {
  return (
    <button
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={estiloBotao({ variante, tamanho, larguraTotal, className })}
      {...resto}
    >
      {carregando && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
      {children}
    </button>
  );
}

/** Mesmo visual do Botao, para quando a ação é ir a outra página. */
export function BotaoLink({ variante, tamanho, larguraTotal, className, ...resto }: ComponentProps<typeof Link> & Estilo) {
  return <Link className={estiloBotao({ variante, tamanho, larguraTotal, className })} {...resto} />;
}
