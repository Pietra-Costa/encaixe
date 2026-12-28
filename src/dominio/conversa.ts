import type { Canal, Espaco, Mensagem, Pedido } from '@/esquemas/espaco';
import { acharCliente, ErroDeRegra, registrar, type Contexto } from './base';
import { diaDe, somarDias } from './datas';
import { propostaVisivel } from './proposta';

export const ACAO_RESPONDER = 'Responder o cliente';
export const ACAO_RETOMAR = 'Retomar contato';

/** RN-36: uma conversa só, em ordem, qualquer que seja o canal. */
export function conversaDe(e: Espaco, clienteId: string): Mensagem[] {
  return e.mensagens.filter((m) => m.clienteId === clienteId).sort((a, b) => a.data.localeCompare(b.data));
}
/** Primeira mensagem do cliente ainda sem resposta da loja. */
export function esperandoDesde(e: Espaco, clienteId: string): string | undefined {
  const conversa = conversaDe(e, clienteId);
  const ultimaDaLoja = conversa.findLastIndex((m) => m.autor !== 'cliente');
  return conversa[ultimaDaLoja + 1]?.data;
}
/** O pedido em aberto mais recente; se não houver, o último. */
export function pedidoAtual(e: Espaco, clienteId: string): Pedido | undefined {
  const dele = e.pedidos.filter((p) => p.clienteId === clienteId).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  return dele.find((p) => p.etapa !== 'fechado' && !p.perda) ?? dele[0];
}

export type ItemDaFila = { clienteId: string; ultima?: Mensagem; esperaDesde?: string };
/** RN-64: quem espera há mais tempo vem primeiro. */
export function filaDeAtendimento(e: Espaco): ItemDaFila[] {
  return e.clientes
    .map((c) => ({ clienteId: c.id, ultima: conversaDe(e, c.id).at(-1), esperaDesde: esperandoDesde(e, c.id) }))
    .sort((a, b) => {
      if (a.esperaDesde && b.esperaDesde) return a.esperaDesde.localeCompare(b.esperaDesde);
      if (a.esperaDesde || b.esperaDesde) return a.esperaDesde ? -1 : 1;
      return (b.ultima?.data ?? '').localeCompare(a.ultima?.data ?? '');
    });
}

/** Quem estava na hora de procurar já foi procurado: marca o retorno seguinte. Em um pedido que não fechou, o lembrete some. */
export function marcarContatoFeito(e: Espaco, p: Pedido, hoje: string) {
  if (p.proximaAcao?.texto !== ACAO_RETOMAR || p.proximaAcao.data > hoje) return;
  if (p.perda) delete p.proximaAcao;
  else p.proximaAcao.data = somarDias(hoje, e.loja.diasRetorno);
}

type Envio = { clienteId: string; canal: Canal; texto: string };

export function enviarMensagem(e: Espaco, ctx: Contexto, { clienteId, canal, texto }: Envio) {
  const c = acharCliente(e, clienteId);
  if (c.naoContatar) throw new ErroDeRegra('Este cliente pediu para não receber contato.');
  const p = pedidoAtual(e, clienteId);
  e.mensagens.push({ id: ctx.novoId(), clienteId, pedidoId: p?.id, canal, autor: ctx.autor, texto, data: ctx.agora.toISOString() });
  if (!p) return;
  const hoje = diaDe(ctx.agora);
  // Responder ou retomar já conta como o contato de hoje.
  if (p.proximaAcao?.texto === ACAO_RESPONDER) p.proximaAcao = { texto: ACAO_RETOMAR, data: hoje };
  marcarContatoFeito(e, p, hoje);
}

/** RN-63 e RN-65: mesmo caminho para a simulação e para o link público. */
export function receberDoCliente(e: Espaco, ctx: Contexto, { clienteId, canal, texto }: Envio) {
  acharCliente(e, clienteId);
  const p = pedidoAtual(e, clienteId);
  e.mensagens.push({ id: ctx.novoId(), clienteId, pedidoId: p?.id, canal, autor: 'cliente', texto, data: ctx.agora.toISOString() });
  if (!p || p.etapa === 'fechado' || p.perda) return;
  p.proximaAcao = { texto: ACAO_RESPONDER, data: diaDe(ctx.agora) };
  const proposta = propostaVisivel(e, p.id);
  if (p.etapa === 'proposta_enviada' && proposta?.enviadaEm) {
    p.etapa = 'em_conversa';
    registrar(e, { ...ctx, autor: 'cliente' }, { clienteId, pedidoId: p.id, canal }, 'Respondeu à proposta');
  }
}
