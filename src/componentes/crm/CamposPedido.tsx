import { Campo } from '@/componentes/ui/Campo';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selecao } from '@/componentes/ui/Selecao';
import { formatarMoeda } from '@/dominio/formato';
import { ROTULO_AMBIENTE, ROTULO_IMOVEL, ROTULO_SITUACAO_IMOVEL } from '@/dominio/rotulos';
import type { Espaco, Pedido } from '@/esquemas/espaco';

export function CamposPedido({ pedido, parceiros }: { pedido?: Pedido; parceiros: Espaco['parceiros'] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {!pedido && (
        <fieldset className="sm:col-span-2">
          <legend className="mb-1 font-semibold">O que a pessoa quer fazer? <span className="font-normal text-texto-suave">(opcional)</span></legend>
          <div className="grid grid-cols-2 sm:grid-cols-3">
            {Object.entries(ROTULO_AMBIENTE).map(([id, nome]) => <Marcador key={id} rotulo={nome} name="ambientes[]" value={id} />)}
          </div>
        </fieldset>
      )}
      <Selecao rotulo="Imóvel" name="imovel" vazio="Não sei ainda" opcoes={ROTULO_IMOVEL} defaultValue={pedido?.imovel} />
      <Selecao rotulo="Situação do imóvel" name="situacao" vazio="Não sei ainda" opcoes={ROTULO_SITUACAO_IMOVEL} defaultValue={pedido?.situacao} />
      <Campo rotulo="Quanto quer gastar" name="valorPretendido" placeholder="15.000 ou 15 mil" defaultValue={pedido?.valorPretendido === undefined ? undefined : formatarMoeda(pedido.valorPretendido)} />
      <Campo rotulo="Para quando" name="prazo" type="date" defaultValue={pedido?.prazo} />
      <Campo rotulo="Quem decide junto" name="quemDecide" defaultValue={pedido?.quemDecide} />
      <Selecao rotulo="Indicado por" name="parceiroId" vazio="Ninguém" opcoes={Object.fromEntries(parceiros.map((p) => [p.id, `${p.nome} (${p.tipo})`]))} defaultValue={pedido?.parceiroId} />
    </div>
  );
}
