import { useId, type ComponentProps } from 'react';
import { estiloEntrada, idDaNota, MolduraCampo, type PropsMoldura } from './MolduraCampo';

export function AreaTexto({ rotulo, rotuloOculto, ajuda, erro, id, className, required, ...resto }: ComponentProps<'textarea'> & PropsMoldura) {
  const gerado = useId();
  const idCampo = id ?? gerado;
  return (
    <MolduraCampo {...{ rotulo, rotuloOculto, ajuda, erro, idCampo, className }} obrigatorio={required}>
      <textarea
        id={idCampo}
        required={required}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || ajuda ? idDaNota(idCampo) : undefined}
        className={estiloEntrada({ comErro: Boolean(erro), className: 'py-2.5' })}
        {...resto}
      />
    </MolduraCampo>
  );
}
