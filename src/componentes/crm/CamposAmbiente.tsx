import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Campo } from '@/componentes/ui/Campo';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selecao } from '@/componentes/ui/Selecao';
import { formatarMedida } from '@/dominio/formato';
import { ROTULO_AMBIENTE } from '@/dominio/rotulos';
import type { Ambiente } from '@/esquemas/espaco';

const MEDIDAS = [['largura', 'Largura'], ['altura', 'Altura'], ['profundidade', 'Profundidade']] as const;

export function CamposAmbiente({ ambiente }: { ambiente?: Ambiente }) {
  return (
    <div className="grid gap-4">
      <Selecao rotulo="Ambiente" name="tipo" required opcoes={ROTULO_AMBIENTE} defaultValue={ambiente?.tipo ?? 'cozinha'} />
      <div className="grid gap-4 sm:grid-cols-3">
        {MEDIDAS.map(([id, nome]) => (
          <div key={id}>
            <Campo rotulo={nome} name={id} placeholder="3,20 m" ajuda={ambiente?.[id]?.origem === 'provisoria' ? 'Usei só para desenhar. Ao salvar, passa a valer.' : undefined} defaultValue={ambiente?.[id] && formatarMedida(ambiente[id].valor)} />
            <Marcador rotulo="Conferida pela loja" name={`${id}Conferida`} defaultChecked={ambiente?.[id]?.origem === 'loja'} className="text-sm" />
          </div>
        ))}
      </div>
      <p className="text-sm text-texto-suave">Se você mudar uma medida já conferida, ela precisa ser conferida de novo.{ambiente?.projeto && ' Mudar a largura ou a altura refaz os móveis para caber na parede.'}</p>
      <Campo rotulo="Estilo e cores" name="estilo" placeholder="Verde com madeirado" defaultValue={ambiente?.estilo} />
      <Campo rotulo="Não pode faltar" name="naoPodeFaltar" ajuda="Separe com vírgulas." placeholder="Ilha, gavetas grandes" defaultValue={ambiente?.naoPodeFaltar.join(', ')} />
      <AreaTexto rotulo="Observações" name="observacoes" rows={3} maxLength={500} defaultValue={ambiente?.observacoes} />
    </div>
  );
}
