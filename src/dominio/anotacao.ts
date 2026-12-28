import type { Espaco, TipoAnotacao } from '@/esquemas/espaco';
import { acharCliente, ErroDeRegra, registrar, type Contexto } from './base';
import { ACAO_RETOMAR, marcarContatoFeito, pedidoAtual } from './conversa';
import { diaDe, formatarData } from './datas';

type Nota = { clienteId: string; tipo: TipoAnotacao; texto: string; proxima?: string; data?: string };

/** RN-84: o que aconteceu fora da tela, como uma ligação ou uma visita, e o que fazer depois. */
export function anotar(e: Espaco, ctx: Contexto, { clienteId, tipo, texto, proxima, data }: Nota) {
  acharCliente(e, clienteId);
  const p = pedidoAtual(e, clienteId), hoje = diaDe(ctx.agora);
  if (proxima || data) {
    if (!podeMarcarProxima(e, clienteId)) throw new ErroDeRegra('Só um pedido em andamento tem próxima ação.');
    if (!data) throw new ErroDeRegra('Escolha o dia da próxima ação.');
    if (data < hoje) throw new ErroDeRegra('A próxima ação não pode ficar no passado.');
  }
  registrar(e, ctx, { clienteId, pedidoId: p?.id }, texto, tipo);
  if (p && data) {
    p.proximaAcao = { texto: proxima ?? ACAO_RETOMAR, data };
    registrar(e, ctx, { clienteId, pedidoId: p.id }, `Próxima ação: ${p.proximaAcao.texto}, ${formatarData(data)}`);
  } else if (p && tipo !== 'anotacao') marcarContatoFeito(e, p, hoje);
}
export function podeMarcarProxima(e: Espaco, clienteId: string): boolean {
  const p = pedidoAtual(e, clienteId);
  return Boolean(p && p.etapa !== 'fechado' && !p.perda);
}
/** As mais recentes primeiro. */
export const anotacoesDe = (e: Espaco, clienteId: string) => e.eventos.filter((v) => v.clienteId === clienteId && v.tipo).sort((a, b) => b.data.localeCompare(a.data));
