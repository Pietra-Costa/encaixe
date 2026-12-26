import { useId, type ComponentProps } from 'react';
import { estiloEntrada, idDaNota, MolduraCampo, type PropsMoldura } from './MolduraCampo';

type PropsSelecao = ComponentProps<'select'> & PropsMoldura & { opcoes: Record<string, string>; vazio?: string; semBorda?: boolean };

export function Selecao({ rotulo, rotuloOculto, ajuda, erro, id, className, required, opcoes, vazio, semBorda, ...resto }: PropsSelecao) {
  const gerado = useId();
  const idCampo = id ?? gerado;
  return (
    <MolduraCampo {...{ rotulo, rotuloOculto, ajuda, erro, idCampo, className }} obrigatorio={required}>
      <select
        id={idCampo}
        required={required}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || ajuda ? idDaNota(idCampo) : undefined}
        className={estiloEntrada({ comErro: Boolean(erro), semBorda })}
        {...resto}
      >
        {vazio !== undefined && <option value="">{vazio}</option>}
        {Object.entries(opcoes).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
      </select>
    </MolduraCampo>
  );
}
