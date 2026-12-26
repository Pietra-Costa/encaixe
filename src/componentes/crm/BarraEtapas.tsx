import { ROTULO_ETAPA } from '@/dominio/rotulos';
import type { Etapa } from '@/esquemas/espaco';

/** Onde o pedido está no caminho da venda. */
export function BarraEtapas({ etapa, className = '' }: { etapa: Etapa; className?: string }) {
  const etapas = Object.keys(ROTULO_ETAPA), atual = etapas.indexOf(etapa), fechado = etapa === 'fechado';
  return (
    <div className={className}>
      <p className="mb-1.5 font-semibold">{ROTULO_ETAPA[etapa]} <span className="sr-only">, etapa {atual + 1} de {etapas.length}</span></p>
      <div aria-hidden className="flex gap-1">{etapas.map((e, i) => <span key={e} className={`h-1.5 flex-1 rounded-full ${i > atual ? 'bg-borda' : fechado ? 'bg-completo' : 'bg-marca'}`} />)}</div>
    </div>
  );
}
