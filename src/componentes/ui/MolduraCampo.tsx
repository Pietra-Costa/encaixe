import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';

export const estiloEntrada = cva(
  'min-h-11 w-full rounded-controle border bg-superficie px-3 text-base text-texto placeholder:text-texto-suave disabled:opacity-55',
  { variants: { comErro: { true: 'border-alerta', false: 'border-borda-campo' }, semBorda: { true: 'border-transparent bg-transparent text-sm font-semibold' } } },
);

/** rotuloOculto: só leitores de tela recebem o rótulo. Use quando o contexto já explica o campo. */
export type PropsMoldura = { rotulo: string; rotuloOculto?: boolean; ajuda?: ReactNode; erro?: string };
export const idDaNota = (idCampo: string) => `${idCampo}-nota`;

/** Rótulo e nota iguais para Campo, Selecao e AreaTexto. */
export function MolduraCampo({ rotulo, rotuloOculto, ajuda, erro, idCampo, obrigatorio, className, children }: PropsMoldura & { idCampo: string; obrigatorio?: boolean; className?: string; children: ReactNode }) {
  const nota = erro ?? ajuda;
  return (
    <div className={className}>
      <label htmlFor={idCampo} className={rotuloOculto ? 'sr-only' : 'mb-1.5 block font-semibold'}>
        {rotulo}
        {!obrigatorio && <span className="font-normal text-texto-suave"> (opcional)</span>}
      </label>
      {children}
      {nota && <p id={idDaNota(idCampo)} className={`mt-1.5 text-sm break-words ${erro ? 'text-alerta' : 'text-texto-suave'}`}>{nota}</p>}
    </div>
  );
}
