import { ETAPAS, type Ambiente, type Espaco, type Etapa, type Pedido } from '@/esquemas/espaco';
import { acharPedido, ErroDeRegra, exigirAberto, registrar, type Contexto } from './base';
import { diaDe } from './datas';
import { clienteRespondeu } from './proposta';
import { ROTULO_AMBIENTE, ROTULO_ETAPA } from './rotulos';

export function faltasDoAmbiente(a: Ambiente): string[] {
  const nome = ROTULO_AMBIENTE[a.tipo].toLowerCase();
  return [(!a.largura || a.largura.origem === 'provisoria') && `Falta a largura: ${nome}`, (!a.altura || a.altura.origem === 'provisoria') && `Falta a altura: ${nome}`].filter((f) => f !== false);
}

const REQUISITOS: Record<Etapa, (e: Espaco, p: Pedido) => string[]> = {
  chegou: () => [],
  entendendo: (_, p) => (p.ambientes.length ? [] : ['Falta confirmar o ambiente']),
  projetando: (_, p) => (p.ambientes.some((a) => !faltasDoAmbiente(a).length) ? [] : p.ambientes.flatMap(faltasDoAmbiente)),
  proposta_enviada: (e, p) => (e.propostas.some((x) => x.pedidoId === p.id && x.situacao !== 'rascunho') ? [] : ['Falta enviar uma proposta']),
  em_conversa: (e, p) => (e.propostas.some((x) => x.pedidoId === p.id && clienteRespondeu(e, p, x)) ? [] : ['Falta o cliente responder à proposta']),
  fechado: (e, p) => (e.propostas.some((x) => x.pedidoId === p.id && x.situacao === 'aprovada') ? [] : ['Falta o cliente aprovar a proposta. Se ele já disse sim, registre na proposta']),
};

/** RN-11: junta o que falta em todas as etapas do caminho. */
export function oQueFalta(e: Espaco, pedido: Pedido, destino: Etapa): string[] {
  const de = ETAPAS.indexOf(pedido.etapa), ate = ETAPAS.indexOf(destino);
  // Quem aprova direto não precisa ter conversado antes.
  return ETAPAS.slice(de + 1, ate + 1).filter((x) => !(x === 'em_conversa' && destino === 'fechado')).flatMap((x) => REQUISITOS[x](e, pedido));
}

/** A etapa seguinte e o que falta para chegar nela. */
export function proximoPasso(e: Espaco, p: Pedido): { etapa: Etapa; faltas: string[] } | undefined {
  const etapa = ETAPAS[ETAPAS.indexOf(p.etapa) + 1];
  return etapa && { etapa, faltas: oQueFalta(e, p, etapa) };
}

export function moverPedido(e: Espaco, ctx: Contexto, { pedidoId, destino, motivo }: { pedidoId: string; destino: Etapa; motivo?: string }) {
  const p = acharPedido(e, pedidoId);
  if (p.etapa === destino) return;
  exigirAberto(p);
  // RN-14
  if (p.etapa === 'fechado') {
    if (ctx.autor !== 'nivaldo') throw new ErroDeRegra('Reabrir um pedido fechado precisa do Nivaldo.');
    if (p.entrega && p.entrega.etapa !== 'conferencia') throw new ErroDeRegra('A produção já começou, então este pedido não pode ser reaberto.');
    if (!motivo?.trim()) throw new ErroDeRegra('Conte por que o pedido está sendo reaberto.', { precisaMotivo: true });
  }
  const faltas = oQueFalta(e, p, destino);
  if (faltas.length) throw new ErroDeRegra(`Ainda não dá para ir para ${ROTULO_ETAPA[destino]}.`, { faltas, naProposta: !oQueFalta(e, p, 'projetando').length });
  const de = ROTULO_ETAPA[p.etapa];
  if (p.etapa === 'fechado') {
    delete p.entrega;
    for (const x of e.propostas) if (x.pedidoId === p.id && x.situacao === 'aprovada') { x.situacao = 'enviada'; delete x.aprovacao; }
  }
  p.etapa = destino;
  if (destino === 'fechado') delete p.proximaAcao;
  else p.proximaAcao ??= { texto: 'Falar com o cliente', data: diaDe(ctx.agora) };
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId: p.id }, `Moveu de ${de} para ${ROTULO_ETAPA[destino]}${motivo ? `. Motivo: ${motivo.trim()}` : ''}`);
}

/** Sobe o pedido até onde os dados já permitem, sem passar de Projetando. */
export function avancarSePuder(e: Espaco, p: Pedido) {
  for (const etapa of ['entendendo', 'projetando'] as const) if (ETAPAS.indexOf(p.etapa) < ETAPAS.indexOf(etapa) && !oQueFalta(e, p, etapa).length) p.etapa = etapa;
}

/** RN-15: concluir uma ação sempre pede a seguinte. */
export function concluirAcao(e: Espaco, ctx: Contexto, { pedidoId, texto, data }: { pedidoId: string; texto: string; data: string }) {
  const p = acharPedido(e, pedidoId);
  exigirAberto(p);
  if (data < diaDe(ctx.agora)) throw new ErroDeRegra('A próxima ação não pode ficar no passado.');
  const feita = p.proximaAcao?.texto;
  p.proximaAcao = { texto, data };
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId: p.id }, feita ? `Concluiu: ${feita}. Próxima: ${texto}` : `Próxima ação: ${texto}`);
}

/** RN-19: atrasadas primeiro, depois as do dia. */
export function acoesDeHoje(e: Espaco, agora: Date): Pedido[] {
  const hoje = diaDe(agora);
  return e.pedidos.filter((p) => p.proximaAcao && p.proximaAcao.data <= hoje).sort((a, b) => a.proximaAcao!.data.localeCompare(b.proximaAcao!.data));
}
