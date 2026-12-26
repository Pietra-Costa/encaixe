import { cva } from 'class-variance-authority';
import { useId, type ComponentProps } from 'react';

const estiloEntrada = cva(
  'min-h-11 w-full rounded-controle border bg-superficie px-3 text-base text-texto placeholder:text-texto-suave disabled:opacity-55',
  { variants: { comErro: { true: 'border-alerta', false: 'border-borda-campo' } } },
);

type PropsCampo = ComponentProps<'input'> & { rotulo: string; ajuda?: string; erro?: string };

export function Campo({ rotulo, ajuda, erro, id, className, required, ...resto }: PropsCampo) {
  const gerado = useId();
  const idCampo = id ?? gerado;
  const idNota = `${idCampo}-nota`;
  const nota = erro ?? ajuda;
  return (
    <div className={className}>
      <label htmlFor={idCampo} className="mb-1.5 block font-semibold">
        {rotulo}
        {!required && <span className="font-normal text-texto-suave"> (opcional)</span>}
      </label>
      <input
        id={idCampo}
        required={required}
        aria-invalid={erro ? true : undefined}
        aria-describedby={nota ? idNota : undefined}
        className={estiloEntrada({ comErro: Boolean(erro) })}
        {...resto}
      />
      {nota && <p id={idNota} className={`mt-1.5 text-sm ${erro ? 'text-alerta' : 'text-texto-suave'}`}>{nota}</p>}
    </div>
  );
}
