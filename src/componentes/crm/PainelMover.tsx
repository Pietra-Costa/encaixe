'use client';

import { useState, useTransition } from 'react';
import { Aviso } from '@/componentes/ui/Aviso';
import { Botao, BotaoLink } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { useFecharDialogo } from '@/componentes/ui/Dialogo';
import type { Resultado } from '@/dominio/resultado';
import { ROTULO_ETAPA } from '@/dominio/rotulos';
import type { Etapa } from '@/esquemas/espaco';
import type { AcaoDeFormulario } from './FormularioAcao';

export type Recusa = { destino: Etapa; resultado: Extract<Resultado, { ok: false }> };
type Props = { acao: AcaoDeFormulario; pedidoId: string; clienteId: string; etapa: Etapa; recusaInicial?: Recusa };

export async function pedirMudanca(acao: AcaoDeFormulario, pedidoId: string, destino: Etapa, motivo = ''): Promise<Resultado> {
  const f = new FormData();
  f.set('pedidoId', pedidoId); f.set('destino', destino); f.set('motivo', motivo);
  try { return await acao(f); } catch { return { ok: false, erro: 'Não foi possível mover. Confira a internet e tente de novo.' }; }
}

/** Alternativa ao arrastar, para teclado e celular. Quando não dá para mover, diz o que falta (RN-11). */
export function PainelMover({ acao, pedidoId, clienteId, etapa, recusaInicial }: Props) {
  const [recusa, setRecusa] = useState(recusaInicial);
  const [motivo, setMotivo] = useState('');
  const [movendo, iniciar] = useTransition();
  const fechar = useFecharDialogo();
  const mover = (destino: Etapa) => iniciar(async () => {
    const resultado = await pedirMudanca(acao, pedidoId, destino, motivo);
    if (resultado.ok) fechar(); else setRecusa({ destino, resultado });
  });
  return (
    <div className="grid gap-4">
      {recusa && (
        <Aviso tom="alerta" titulo={recusa.resultado.erro}>
          {recusa.resultado.faltas && (
            <>
              <ul className="list-disc pl-5">{recusa.resultado.faltas.map((f) => <li key={f}>{f}</li>)}</ul>
              <BotaoLink href={recusa.resultado.naProposta ? `/pedidos/${pedidoId}/proposta` : `/clientes/${clienteId}`} onClick={fechar} variante="secundario" tamanho="compacto" className="mt-3">{recusa.resultado.naProposta ? 'Abrir a proposta' : 'Abrir a pasta para completar'}</BotaoLink>
            </>
          )}
        </Aviso>
      )}
      {recusa?.resultado.precisaMotivo && (
        <div className="grid gap-3">
          <Campo rotulo="Motivo" required maxLength={300} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          <Botao carregando={movendo} disabled={!motivo.trim()} onClick={() => mover(recusa.destino)} className="justify-self-start">Reabrir em {ROTULO_ETAPA[recusa.destino]}</Botao>
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(ROTULO_ETAPA) as Etapa[]).map((e) => (
          <Botao key={e} variante="secundario" disabled={movendo || e === etapa} onClick={() => mover(e)}>
            {ROTULO_ETAPA[e]}{e === etapa && ' (etapa atual)'}
          </Botao>
        ))}
      </div>
    </div>
  );
}
