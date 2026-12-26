import { useId, type ComponentProps, type ReactNode } from 'react';

/** Caixa de marcar com o rótulo clicável. A ajuda aparece embaixo. */
export function Marcador({ rotulo, ajuda, className = '', ...resto }: Omit<ComponentProps<'input'>, 'type'> & { rotulo: string; ajuda?: ReactNode }) {
  const nota = useId(), caixa = (
    <label className={`inline-flex min-h-10 cursor-pointer items-center gap-2 ${className}`}>
      <input type="checkbox" className="size-5 shrink-0 accent-completo" aria-describedby={ajuda ? nota : undefined} {...resto} />
      {rotulo}
    </label>
  );
  return ajuda ? <div>{caixa}<p id={nota} className="-mt-1 mb-1.5 pl-7 text-sm break-words text-texto-suave">{ajuda}</p></div> : caixa;
}
