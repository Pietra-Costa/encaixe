'use client';

import { useState } from 'react';
import { Campo } from '@/componentes/ui/Campo';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selecao } from '@/componentes/ui/Selecao';
import { ROTULO_AMBIENTE, ROTULO_IMOVEL, ROTULO_SITUACAO_IMOVEL } from '@/dominio/rotulos';
import type { Espaco, Pedido } from '@/esquemas/espaco';
import { CampoMoeda } from './CampoMoeda';

const OUTRA = 'outra';

export function CamposPedido({ pedido, parceiros }: { pedido?: Pedido; parceiros: Espaco['parceiros'] }) {
  const [indicacao, setIndicacao] = useState(pedido?.parceiroId ?? '');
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
      <CampoMoeda rotulo="Quanto quer gastar" name="valorPretendido" centavos={pedido?.valorPretendido} />
      <Campo rotulo="Para quando" name="prazo" type="date" defaultValue={pedido?.prazo} />
      <Campo rotulo="Quem decide junto" name="quemDecide" defaultValue={pedido?.quemDecide} />
      <Selecao rotulo="Indicado por" name={indicacao === OUTRA ? undefined : 'parceiroId'} vazio="Ninguém" opcoes={{ ...Object.fromEntries(parceiros.map((p) => [p.id, p.tipo ? `${p.nome} (${p.tipo})` : p.nome])), [OUTRA]: 'Outra pessoa' }} value={indicacao} onChange={(e) => setIndicacao(e.target.value)} />
      {indicacao === OUTRA && <Campo rotulo="Quem indicou" name="indicadoPor" required maxLength={120} ajuda="Fica na lista para os próximos pedidos." />}
    </div>
  );
}
