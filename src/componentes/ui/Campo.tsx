import { useId, type ComponentProps } from 'react';
import { estiloEntrada, idDaNota, MolduraCampo, type PropsMoldura } from './MolduraCampo';

export function Campo({ rotulo, rotuloOculto, ajuda, erro, id, className, required, ...resto }: ComponentProps<'input'> & PropsMoldura) {
  const gerado = useId();
  const idCampo = id ?? gerado;
  return (
    <MolduraCampo {...{ rotulo, rotuloOculto, ajuda, erro, idCampo, className }} obrigatorio={required}>
      <input
        id={idCampo}
        required={required}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || ajuda ? idDaNota(idCampo) : undefined}
        className={estiloEntrada({ comErro: Boolean(erro) })}
        {...resto}
      />
    </MolduraCampo>
  );
}
