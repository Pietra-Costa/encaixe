import type { Espaco, Pedido } from '@/esquemas/espaco';
import { acharCliente } from './base';
import { conversaDe, filaDeAtendimento, pedidoAtual } from './conversa';
import { lerConversa, pegar } from './leitura';
import { ambientesComProjeto, ultimaProposta } from './proposta';

export type Passo = { texto: string; href: string };
/** O botão principal do pedido: sempre o próximo passo da venda. */
export function passoPrincipal(e: Espaco, p: Pedido): Passo {
  const base = `/pedidos/${p.id}`, x = ultimaProposta(e, p.id);
  if (x) return { texto: x.situacao === 'rascunho' ? 'Continuar proposta' : 'Ver proposta', href: `${base}/proposta` };
  return ambientesComProjeto(p).length ? { texto: 'Fazer proposta', href: `${base}/proposta` } : { texto: 'Montar projeto', href: `${base}/projeto` };
}

/** Quem espera há mais tempo e já contou o bastante para virar projeto. */
export function sugestaoDeMontagem(e: Espaco, agora: Date) {
  for (const { clienteId, esperaDesde } of filaDeAtendimento(e)) {
    const pedido = esperaDesde ? pedidoAtual(e, clienteId) : undefined;
    if (!pedido || pedido.etapa === 'fechado' || pedido.perda || ambientesComProjeto(pedido).length) continue;
    const mensagens = conversaDe(e, clienteId), leitura = lerConversa(mensagens, agora), tipo = pegar(leitura, 'ambiente') ?? pedido.ambientes[0]?.tipo;
    if (!tipo) continue;
    return { cliente: acharCliente(e, clienteId), pedido, tipo, mensagens: mensagens.filter((m) => m.autor === 'cliente'), leitura };
  }
  return null;
}
