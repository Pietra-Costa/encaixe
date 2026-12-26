import { Check } from 'lucide-react';
import { formatarData } from '@/dominio/datas';
import { ROTULO_ENTREGA } from '@/dominio/rotulos';
import type { EtapaEntrega } from '@/esquemas/espaco';

type Entrega = { etapa: EtapaEntrega; dataEntrega?: string; dataMontagem?: string };

/** O mesmo acompanhamento para a loja e para o cliente (RN-50). */
export function PassosEntrega({ entrega }: { entrega: Entrega }) {
  const etapas = Object.entries(ROTULO_ENTREGA), atual = etapas.findIndex(([e]) => e === entrega.etapa), acabou = entrega.etapa === 'concluido';
  const datas: Partial<Record<string, string>> = { entrega: entrega.dataEntrega, montagem: entrega.dataMontagem };
  return (
    <ol className="grid gap-2 sm:flex sm:gap-1">
      {etapas.map(([e, nome], i) => {
        const feita = i < atual || acabou, agora = i === atual && !acabou, data = datas[e];
        return (
          <li key={e} aria-current={agora ? 'step' : undefined} className={`flex items-start gap-2 border-l-4 pl-3 sm:flex-1 sm:border-t-4 sm:border-l-0 sm:pt-2 sm:pl-0 ${feita ? 'border-completo' : agora ? 'border-acao' : 'border-borda'}`}>
            <span className={agora ? 'font-bold' : feita ? '' : 'text-texto-suave'}>{nome}{agora && <span className="sr-only"> (agora)</span>}{data && <span className="block text-sm font-normal tabular-nums">{formatarData(data)}</span>}</span>
            {feita && <Check aria-label="feito" className="mt-0.5 size-4 shrink-0 text-completo" />}
          </li>
        );
      })}
    </ol>
  );
}
