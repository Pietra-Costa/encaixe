import type { Canal, Espaco, Pedido, Proposta, Retrato } from '@/esquemas/espaco';
import { acharCliente, acharPedido, ErroDeRegra, exigirAberto, exigirNivaldo, registrar, type Contexto } from './base';
import { ACAO_RETOMAR, receberDoCliente } from './conversa';
import { diaDe, momentoEm, somarDias } from './datas';
import { formatarPercentual } from './formato';
import { emLista, naoDesenhoDoPedido } from './naoDesenho';
import { somarPrecos, vender } from './oferta';
import { ROTULO_CANAL } from './rotulos';
import { basesCompletas, basesDaProposta, pendenciasDoEnvio, precisaDoNivaldo, precosBase, propostaVisivel, ultimaProposta } from './proposta';

export const ACAO_MUDANCA = 'Responder ao pedido de mudança';
export type DadosProposta = Pick<Proposta, 'ajuste' | 'motivo' | 'mensagem' | 'mostrarPorAmbiente' | 'entrada' | 'parcelas'> & Partial<Pick<Proposta, 'mostrarDetalhes' | 'duasOpcoes'>>;

/** Edita o rascunho aberto. Se a última já foi enviada, abre uma nova versão (RN-32). */
export function salvarProposta(e: Espaco, ctx: Contexto, { pedidoId, dados }: { pedidoId: string; dados: DadosProposta }): string {
  const p = acharPedido(e, pedidoId), ultima = ultimaProposta(e, pedidoId);
  exigirAberto(p);
  if (p.etapa === 'fechado') throw new ErroDeRegra('Este pedido já foi fechado. Reabra antes de mudar a proposta.');
  if (!precosBase(e, p).length) throw new ErroDeRegra('Monte o projeto de um ambiente antes da proposta.');
  if (dados.ajuste !== 0 && !dados.motivo?.trim()) throw new ErroDeRegra('Conte o motivo do ajuste. Só a loja vê.');
  const rascunho = ultima?.situacao === 'rascunho' ? ultima : undefined;
  const jaDecidida = rascunho?.ajuste === dados.ajuste && (rascunho.autorizacao === 'autorizada' || rascunho.autorizacao === 'recusada') ? rascunho.autorizacao : undefined;
  const autorizacao = !precisaDoNivaldo(e, p, dados.ajuste) ? 'dispensada' : ctx.autor === 'nivaldo' ? 'autorizada' : jaDecidida ?? 'aguardando';
  if (rascunho) Object.assign(rascunho, dados, { autorizacao });
  else e.propostas.push({ id: ctx.novoId(), pedidoId, versao: (ultima?.versao ?? 0) + 1, situacao: 'rascunho', aberturas: 0, autorizacao, mostrarDetalhes: true, duasOpcoes: false, ...dados });
  if (autorizacao === 'aguardando' && rascunho?.autorizacao !== 'aguardando') registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `Pediu ao Nivaldo um desconto de ${formatarPercentual(-dados.ajuste)}`);
  return ultimaProposta(e, pedidoId)!.id;
}
/** RN-22 */
export function decidirDesconto(e: Espaco, ctx: Contexto, { pedidoId, autorizar }: { pedidoId: string; autorizar: boolean }) {
  exigirNivaldo(ctx, 'Decidir um desconto');
  const x = ultimaProposta(e, pedidoId);
  if (x?.situacao !== 'rascunho' || x.autorizacao !== 'aguardando') throw new ErroDeRegra('Não há desconto esperando decisão.');
  x.autorizacao = autorizar ? 'autorizada' : 'recusada';
  registrar(e, ctx, { clienteId: acharPedido(e, pedidoId).clienteId, pedidoId }, autorizar ? `Autorizou o desconto de ${formatarPercentual(-x.ajuste)}` : `Recusou o desconto de ${formatarPercentual(-x.ajuste)}`);
}
export function excluirRascunho(e: Espaco, ctx: Contexto, pedidoId: string) {
  const x = ultimaProposta(e, pedidoId);
  if (x?.situacao !== 'rascunho') throw new ErroDeRegra('Só rascunhos podem ser excluídos.');
  e.propostas = e.propostas.filter((y) => y !== x);
  registrar(e, ctx, { clienteId: acharPedido(e, pedidoId).clienteId, pedidoId }, 'Excluiu o rascunho da proposta');
}

export function tirarRetrato(e: Espaco, p: Pedido, { ajuste, duasOpcoes = false }: { ajuste: number; duasOpcoes?: boolean }): Retrato {
  const ambientes = vender(basesDaProposta(e, p), ajuste), completas = duasOpcoes ? basesCompletas(e, p) : undefined, completa = completas && vender(completas, ajuste);
  const { nome, corPrincipal, corApoio, contato } = e.loja;
  return { loja: { nome, corPrincipal, corApoio, contato }, cliente: acharCliente(e, p.clienteId).nome, ambientes, total: somarPrecos(ambientes), completa: completa && { ambientes: completa, total: somarPrecos(completa) } };
}

/** RN-12, RN-17, RN-30 e RN-32: tudo em uma gravação só. */
export function enviarProposta(e: Espaco, ctx: Contexto, { pedidoId, canal, token, combinado = false }: { pedidoId: string; canal: Canal; token: string; /** RN-90 */ combinado?: boolean }) {
  const p = acharPedido(e, pedidoId), x = ultimaProposta(e, pedidoId), c = acharCliente(e, p.clienteId);
  exigirAberto(p);
  if (x?.situacao !== 'rascunho') throw new ErroDeRegra('Salve a proposta antes de enviar.');
  if (c.naoContatar) throw new ErroDeRegra('Este cliente pediu para não receber contato.');
  const faltas = pendenciasDoEnvio(p);
  if (faltas.length) throw new ErroDeRegra('Ainda não dá para enviar.', { faltas });
  if (precisaDoNivaldo(e, p, x.ajuste) && x.autorizacao !== 'autorizada') throw new ErroDeRegra(x.autorizacao === 'recusada' ? 'O Nivaldo recusou este desconto. Mude o ajuste.' : 'Este desconto está esperando o Nivaldo.');
  const fora = naoDesenhoDoPedido(e, p);
  if (fora.length && !combinado) throw new ErroDeRegra(`O preço não inclui ${emLista(fora)}. Confirme que o cliente sabe antes de enviar.`);
  for (const y of e.propostas) if (y.pedidoId === pedidoId && y.situacao === 'enviada') y.situacao = 'substituida';
  const agora = ctx.agora.toISOString(), hoje = diaDe(ctx.agora);
  Object.assign(x, { situacao: 'enviada', retrato: tirarRetrato(e, p, x), enviadaEm: agora, venceEm: momentoEm(somarDias(hoje, e.loja.diasValidade), '23:59') });
  p.token ??= token;
  p.etapa = 'proposta_enviada';
  p.proximaAcao = { texto: ACAO_RETOMAR, data: somarDias(hoje, e.loja.diasRetorno) };
  e.mensagens.push({ id: ctx.novoId(), clienteId: c.id, pedidoId, canal, autor: ctx.autor, data: agora, propostaId: x.id, texto: x.versao === 1 ? `${c.nome.split(' ')[0]}, sua proposta ficou pronta! Dá para ver o projeto em 3D e responder por lá.` : `${c.nome.split(' ')[0]}, atualizei a sua proposta. O link é o mesmo.` });
  registrar(e, ctx, { clienteId: c.id, pedidoId, canal }, `${x.versao === 1 ? 'Enviou a proposta' : `Enviou a versão ${x.versao} da proposta`}${fora.length ? `. Fora do preço, já combinado: ${emLista(fora)}` : ''}`);
}

const doCliente = (ctx: Contexto): Contexto => ({ ...ctx, autor: 'cliente' });
/** RN-13 */
export function registrarAbertura(e: Espaco, ctx: Contexto, pedidoId: string) {
  const x = propostaVisivel(e, pedidoId), p = acharPedido(e, pedidoId);
  if (!x) return;
  if (++x.aberturas === 1) registrar(e, doCliente(ctx), { clienteId: p.clienteId, pedidoId, canal: 'link' }, 'Abriu a proposta');
}
/** RN-42, RN-47 e RN-68. Repetir o toque não aprova duas vezes. */
export function aprovarProposta(e: Espaco, ctx: Contexto, { pedidoId, propostaId, nome, completa = false, canal }: { pedidoId: string; propostaId: string; nome: string; completa?: boolean; /** RN-91: por onde o cliente disse sim, quando é a loja que registra. */ canal?: Canal }) {
  const p = acharPedido(e, pedidoId), x = propostaVisivel(e, pedidoId);
  if (x?.situacao === 'aprovada') return;
  if (p.perda) throw new ErroDeRegra('Esta proposta foi encerrada. Peça uma atualização para a loja.');
  if (!x || x.id !== propostaId) throw new ErroDeRegra('A loja atualizou esta proposta. Recarregue a página para ver a nova.');
  if (x.venceEm && Date.parse(x.venceEm) < ctx.agora.getTime()) throw new ErroDeRegra('Esta proposta venceu. Peça uma atualização para a loja.');
  if (completa && !x.retrato?.completa) throw new ErroDeRegra('Esta opção não está mais disponível. Recarregue a página.');
  if (x.retrato?.completa) {
    // Fica só o que foi escolhido: é o que vai para a produção e para a lista de material.
    if (completa) Object.assign(x.retrato, x.retrato.completa);
    delete x.retrato.completa;
    for (const v of x.retrato.ambientes) { const a = p.ambientes.find((y) => y.id === v.id); if (completa && a?.projeto) a.projeto = { ...v.desenho, original: a.projeto.original }; }
    x.aprovacao = { nome, data: ctx.agora.toISOString(), completa };
  } else x.aprovacao = { nome, data: ctx.agora.toISOString() };
  x.situacao = 'aprovada';
  delete x.mudanca;
  p.etapa = 'fechado'; p.entrega = { etapa: 'conferencia' };
  delete p.proximaAcao;
  const oque = completa ? 'a versão completa' : 'a proposta';
  if (canal) { x.aprovacao.canal = canal; registrar(e, ctx, { clienteId: p.clienteId, pedidoId, canal }, `Registrou que ${nome} aprovou ${oque}. Canal: ${ROTULO_CANAL[canal]}`); }
  else registrar(e, doCliente(ctx), { clienteId: p.clienteId, pedidoId, canal: 'link' }, `Aprovou ${oque} como ${nome}`);
}
/** RN-18 */
export function pedirMudanca(e: Espaco, ctx: Contexto, { pedidoId, texto }: { pedidoId: string; texto: string }) {
  const p = acharPedido(e, pedidoId), x = propostaVisivel(e, pedidoId);
  if (x?.situacao !== 'enviada') throw new ErroDeRegra('Esta proposta não aceita mais mudanças por aqui. Fale com a loja.');
  receberDoCliente(e, ctx, { clienteId: p.clienteId, canal: 'link', texto });
  x.mudanca = { texto, data: ctx.agora.toISOString() };
  if (!p.perda) p.proximaAcao = { texto: ACAO_MUDANCA, data: diaDe(ctx.agora) };
}
