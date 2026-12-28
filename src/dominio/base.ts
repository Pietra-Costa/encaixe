import type { Autor, Canal, Cliente, Espaco, Pedido, TipoAnotacao } from '@/esquemas/espaco';

/** Regra de negócio não atendida. A mensagem é mostrada à pessoa. */
export class ErroDeRegra extends Error {
  constructor(mensagem: string, readonly detalhe: { faltas?: string[]; duplicadoId?: string; precisaMotivo?: boolean; naProposta?: boolean } = {}) {
    super(mensagem);
  }
}

/** O que vem de fora do domínio: quem age, quando, e como gerar ids. */
export type Contexto = { autor: Autor; agora: Date; novoId: () => string };

export function acharCliente(e: Espaco, id: string): Cliente {
  const c = e.clientes.find((x) => x.id === id);
  if (!c) throw new ErroDeRegra('Este cliente não existe mais.');
  return c;
}
export function acharPedido(e: Espaco, id: string): Pedido {
  const p = e.pedidos.find((x) => x.id === id);
  if (!p) throw new ErroDeRegra('Este pedido não existe mais.');
  return p;
}
/** RN-81: antes de mexer em um pedido que não fechou, a loja reabre. */
export function exigirAberto(p: Pedido) {
  if (p.perda) throw new ErroDeRegra('Este pedido não fechou. Reabra antes de continuar.');
}
export function exigirNivaldo(ctx: Contexto, acao: string) {
  if (ctx.autor !== 'nivaldo') throw new ErroDeRegra(`${acao} precisa do Nivaldo.`);
}
/** RN-09 */
export function registrar(e: Espaco, ctx: Contexto, alvo: { clienteId: string; pedidoId?: string; canal?: Canal }, texto: string, tipo?: TipoAnotacao) {
  e.eventos.push({ id: ctx.novoId(), ...alvo, data: ctx.agora.toISOString(), autor: ctx.autor, tipo, texto });
}
