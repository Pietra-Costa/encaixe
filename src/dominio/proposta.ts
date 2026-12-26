import type { Espaco, Pedido, Proposta } from '@/esquemas/espaco';

export type SituacaoProposta = 'nao_feita' | 'rascunho' | 'enviada' | 'aberta' | 'respondida' | 'aprovada' | 'vencida';
export const ROTULO_PROPOSTA: Record<SituacaoProposta, string> = {
  nao_feita: 'Proposta não feita', rascunho: 'Proposta em rascunho', enviada: 'Proposta enviada',
  aberta: 'Proposta aberta', respondida: 'Cliente respondeu', aprovada: 'Proposta aprovada', vencida: 'Proposta vencida',
};

export function ultimaProposta(e: Espaco, pedidoId: string): Proposta | undefined {
  return e.propostas.filter((p) => p.pedidoId === pedidoId).sort((a, b) => b.versao - a.versao)[0];
}
export function clienteRespondeu(e: Espaco, pedido: Pedido, proposta: Proposta): boolean {
  return Boolean(proposta.enviadaEm) && e.mensagens.some((m) => m.clienteId === pedido.clienteId
    && (!m.pedidoId || m.pedidoId === pedido.id) && m.autor === 'cliente' && m.data > proposta.enviadaEm!);
}
/** RN-62 */
export function situacaoProposta(e: Espaco, pedido: Pedido, agora: Date): SituacaoProposta {
  const p = ultimaProposta(e, pedido.id);
  if (!p) return 'nao_feita';
  if (p.situacao === 'aprovada') return 'aprovada';
  if (p.situacao === 'rascunho') return 'rascunho';
  if (p.venceEm && Date.parse(p.venceEm) < agora.getTime()) return 'vencida';
  if (clienteRespondeu(e, pedido, p)) return 'respondida';
  return p.aberturas > 0 ? 'aberta' : 'enviada';
}
