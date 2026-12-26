import { Selo } from '@/componentes/ui/Selo';
import { ROTULO_PROPOSTA, type SituacaoProposta } from '@/dominio/proposta';

const TOM = { nao_feita: 'neutro', rascunho: 'neutro', enviada: 'neutro', aberta: 'neutro', respondida: 'destaque', aprovada: 'completo', vencida: 'falta' } as const;

/** RN-62 */
export function SeloProposta({ situacao }: { situacao: SituacaoProposta }) {
  return <Selo tom={TOM[situacao]}>{ROTULO_PROPOSTA[situacao]}</Selo>;
}
