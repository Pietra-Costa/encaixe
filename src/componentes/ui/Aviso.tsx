import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

const estiloAviso = cva('rounded-cartao px-4 py-3', {
  variants: {
    tom: {
      informacao: 'bg-superficie-suave text-texto',
      sucesso: 'bg-completo-suave text-completo',
      alerta: 'bg-alerta-suave text-alerta',
    },
  },
  defaultVariants: { tom: 'informacao' },
});

type PropsAviso = VariantProps<typeof estiloAviso> & { titulo: string; children?: ReactNode; className?: string };

export function Aviso({ tom, titulo, children, className }: PropsAviso) {
  return (
    <div role={tom === 'alerta' ? 'alert' : 'status'} className={estiloAviso({ tom, className })}>
      <p className="font-semibold">{titulo}</p>
      {children && <div className="mt-0.5 text-texto">{children}</div>}
    </div>
  );
}
