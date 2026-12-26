import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

const estiloSelo = cva('inline-flex items-center whitespace-nowrap rounded-controle px-2 py-0.5 text-sm font-semibold', {
  variants: {
    tom: {
      neutro: 'bg-superficie-suave text-texto',
      destaque: 'bg-acao text-sobre-acao',
      completo: 'bg-completo-suave text-completo',
      falta: 'bg-alerta-suave text-alerta',
    },
  },
  defaultVariants: { tom: 'neutro' },
});

/** A cor reforça, mas o texto sempre diz a situação sozinho. */
export function Selo({ tom, className, ...resto }: ComponentProps<'span'> & VariantProps<typeof estiloSelo>) {
  return <span className={estiloSelo({ tom, className })} {...resto} />;
}
