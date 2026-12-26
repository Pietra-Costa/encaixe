import { ETAPAS_ENTREGA, type Espaco, type Pedido } from '@/esquemas/espaco';
import { acharPedido, ErroDeRegra, registrar, type Contexto } from './base';
import { diaDe, somarDias } from './datas';
import { baixarMaterial, materialQueFalta } from './estoque';
import { ROTULO_AMBIENTE, ROTULO_ENTREGA } from './rotulos';

const DIAS_POS_MONTAGEM = 7;
export const proximaEntrega = (p: Pedido) => (p.entrega ? ETAPAS_ENTREGA[ETAPAS_ENTREGA.indexOf(p.entrega.etapa) + 1] : undefined);

/** RN-48: só corta a chapa quem mediu a parede. */
export const medidasSemConferir = (p: Pedido) => p.ambientes.flatMap((a) =>
  (['largura', 'altura'] as const).filter((m) => a[m]?.origem !== 'loja').map((m) => `Conferir a ${m}: ${ROTULO_AMBIENTE[a.tipo].toLowerCase()}`));

/** RN-47 a RN-51 */
export function avancarEntrega(e: Espaco, ctx: Contexto, { pedidoId, data }: { pedidoId: string; data?: string }) {
  const p = acharPedido(e, pedidoId), destino = proximaEntrega(p);
  if (!p.entrega || !destino) throw new ErroDeRegra('Este pedido não está em entrega.');
  if (destino === 'producao') {
    const faltas = medidasSemConferir(p);
    if (faltas.length) throw new ErroDeRegra('A produção só começa com todas as medidas conferidas pela loja.', { faltas });
    const material = materialQueFalta(e, p);
    if (material.length) throw new ErroDeRegra('Falta material para começar. Veja em Materiais.', { faltas: material });
    baixarMaterial(e, p);
  }
  if (destino === 'entrega' || destino === 'montagem') {
    if (!data) throw new ErroDeRegra(`Marque a data da ${ROTULO_ENTREGA[destino].toLowerCase()}.`);
    p.entrega[destino === 'entrega' ? 'dataEntrega' : 'dataMontagem'] = data;
  }
  p.entrega.etapa = destino;
  if (destino === 'concluido') p.proximaAcao = { texto: 'Perguntar se ficou tudo certo', data: somarDias(diaDe(ctx.agora), DIAS_POS_MONTAGEM) };
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `${ROTULO_ENTREGA[destino]}${data ? ` marcada para ${data.split('-').reverse().join('/')}` : ''}`);
}
export function concluirPosVenda(e: Espaco, ctx: Contexto, pedidoId: string) {
  const p = acharPedido(e, pedidoId);
  if (p.etapa !== 'fechado' || !p.proximaAcao) throw new ErroDeRegra('Não há ação para concluir.');
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `Concluiu: ${p.proximaAcao.texto}`);
  delete p.proximaAcao;
}
