import type { Ambiente, Espaco, Pedido, Proposta } from '@/esquemas/espaco';
import { comAjuste, custoDoDesenho, precoCalculado, precoDoDesenho, precoMinimo } from './preco';
import { ROTULO_AMBIENTE } from './rotulos';

export type SituacaoProposta = 'nao_feita' | 'rascunho' | 'enviada' | 'aberta' | 'respondida' | 'aprovada' | 'vencida';
export const ROTULO_PROPOSTA: Record<SituacaoProposta, string> = {
  nao_feita: 'Proposta não feita', rascunho: 'Proposta em rascunho', enviada: 'Proposta enviada',
  aberta: 'Proposta aberta', respondida: 'Cliente respondeu', aprovada: 'Proposta aprovada', vencida: 'Proposta vencida',
};

export function ultimaProposta(e: Espaco, pedidoId: string): Proposta | undefined {
  return e.propostas.filter((p) => p.pedidoId === pedidoId).sort((a, b) => b.versao - a.versao)[0];
}
/** O que o cliente enxerga: a versão enviada mais recente, nunca um rascunho (RN-33). */
export function propostaVisivel(e: Espaco, pedidoId: string): Proposta | undefined {
  return e.propostas.filter((p) => p.pedidoId === pedidoId && (p.situacao === 'enviada' || p.situacao === 'aprovada')).sort((a, b) => b.versao - a.versao)[0];
}

type ComProjeto = Ambiente & Required<Pick<Ambiente, 'projeto' | 'largura' | 'altura'>>;
export const ambientesComProjeto = (p: Pedido) => p.ambientes.filter((a): a is ComProjeto => Boolean(a.projeto && a.largura && a.altura));

/** Preço de tabela de cada ambiente, sem arredondar e sem mostrar custo ou margem. */
export const precosBase = (e: Espaco, p: Pedido) => ambientesComProjeto(p).map((a) => ({ ambiente: a, base: precoCalculado(custoDoDesenho(a.projeto, e.loja.precos), e.loja) }));
/** Enviada usa o retrato; rascunho acompanha a tabela atual (RN-24). */
export function totalDaProposta(e: Espaco, x: Proposta): number {
  const pedido = e.pedidos.find((p) => p.id === x.pedidoId);
  return x.retrato?.total ?? (pedido ? precosBase(e, pedido).reduce((s, b) => s + comAjuste(b.base, x.ajuste), 0) : 0);
}
/** O melhor valor conhecido: o da proposta ou, antes dela, o do projeto. */
export function valorDoPedido(e: Espaco, p: Pedido): number | undefined {
  const x = ultimaProposta(e, p.id);
  if (x) return totalDaProposta(e, x);
  const prontos = ambientesComProjeto(p);
  return prontos.length ? prontos.reduce((s, a) => s + precoDoDesenho(a.projeto, e.loja), 0) : undefined;
}
/** RN-22 e RN-23 */
export function precisaDoNivaldo(e: Espaco, p: Pedido, ajuste: number): boolean {
  if (ajuste >= 0) return false;
  const custo = ambientesComProjeto(p).reduce((s, a) => s + custoDoDesenho(a.projeto, e.loja.precos), 0);
  return -ajuste > e.loja.limiteDescontoRute || comAjuste(precoCalculado(custo, e.loja), ajuste) < precoMinimo(custo, e.loja);
}
/** O maior desconto, de meio em meio por cento, que a Rute pode dar sozinha. */
export function descontoLivre(e: Espaco, p: Pedido): number {
  let d = Math.floor(e.loja.limiteDescontoRute * 2) / 2;
  while (d > 0 && precisaDoNivaldo(e, p, -d)) d -= 0.5;
  return Math.max(0, d);
}
/** RN-39: o que impede o envio. */
export function pendenciasDoEnvio(p: Pedido): string[] {
  if (!p.ambientes.length) return ['Falta montar o projeto de um ambiente'];
  return p.ambientes.flatMap((a) => {
    const nome = ROTULO_AMBIENTE[a.tipo].toLowerCase(), falta = (m: 'largura' | 'altura') => !a[m] || a[m].origem === 'provisoria';
    if (falta('largura')) return [`Falta a largura: ${nome}`];
    if (falta('altura')) return [`Falta a altura: ${nome}`];
    return a.projeto ? [] : [`Falta montar o projeto: ${nome}`];
  });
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
