import type { Espaco, MotivoPerda, Pedido } from '@/esquemas/espaco';
import { acharPedido, ErroDeRegra, registrar, type Contexto } from './base';
import { ACAO_RETOMAR } from './conversa';
import { diaDe } from './datas';
import { valorDoPedido } from './proposta';
import { ROTULO_PERDA } from './rotulos';
import { ultimosMeses, type Barra } from './vendas';

/** RN-81: a venda sai do funil, mas o motivo e o valor ficam. A etapa não muda, para poder voltar. */
export function marcarPerda(e: Espaco, ctx: Contexto, { pedidoId, motivo, detalhe }: { pedidoId: string; motivo: MotivoPerda; detalhe?: string }) {
  const p = acharPedido(e, pedidoId), explicacao = detalhe?.trim();
  if (p.etapa === 'fechado') throw new ErroDeRegra('Esta venda já foi fechada.');
  if (p.perda) return;
  if (motivo === 'outro' && !explicacao) throw new ErroDeRegra('Conte o que aconteceu.');
  p.perda = { motivo, detalhe: explicacao || undefined, valor: valorDoPedido(e, p) ?? p.valorPretendido, data: diaDe(ctx.agora) };
  delete p.proximaAcao;
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `Não fechou: ${ROTULO_PERDA[motivo]}${explicacao ? `. ${explicacao}` : ''}`);
}
/** RN-82 */
export function reabrirPerdido(e: Espaco, ctx: Contexto, pedidoId: string) {
  const p = acharPedido(e, pedidoId);
  if (!p.perda) return;
  delete p.perda;
  p.proximaAcao = { texto: ACAO_RETOMAR, data: diaDe(ctx.agora) };
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, 'Reabriu o pedido');
}

type Perdido = Pedido & { perda: NonNullable<Pedido['perda']> };
/** As mais recentes primeiro. */
export const vendasPerdidas = (e: Espaco) => e.pedidos.filter((p): p is Perdido => Boolean(p.perda)).sort((a, b) => b.perda.data.localeCompare(a.perda.data));

/** RN-83: o motivo que mais custou vem primeiro. */
export function perdasPorMotivo(e: Espaco, agora: Date, meses = 6): Barra[] {
  const desde = ultimosMeses(agora, meses)[0]!.chave, porMotivo = new Map<MotivoPerda, Barra>();
  for (const { perda } of vendasPerdidas(e)) {
    if (perda.data < desde) continue;
    const b = porMotivo.get(perda.motivo) ?? { rotulo: ROTULO_PERDA[perda.motivo], valor: 0, quantas: 0 };
    b.valor += perda.valor ?? 0; b.quantas++; porMotivo.set(perda.motivo, b);
  }
  return [...porMotivo.values()].sort((a, b) => b.valor - a.valor || b.quantas - a.quantas);
}
