import type { ComponentProps } from 'react';

/** Caixa de marcar com o rótulo clicável. */
export function Marcador({ rotulo, className = '', ...resto }: Omit<ComponentProps<'input'>, 'type'> & { rotulo: string }) {
  return (
    <label className={`inline-flex min-h-10 cursor-pointer items-center gap-2 ${className}`}>
      <input type="checkbox" className="size-5 shrink-0 accent-completo" {...resto} />
      {rotulo}
    </label>
  );
}
