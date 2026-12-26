import type { Canal, Espaco, Etapa, Pedido } from '@/esquemas/espaco';
import { acharCliente } from './base';
import { diaDe, formatarDia } from './datas';
import { formatarMoeda } from './formato';
import { situacaoProposta, ultimaProposta, type SituacaoProposta } from './proposta';
import { ROTULO_AMBIENTE } from './rotulos';

export type CartaoDoFunil = {
  id: string; clienteId: string; nome: string; canal: Canal; etapa: Etapa;
  ambientes: string; proposta: SituacaoProposta; valor?: string;
  acao?: { texto: string; quando: string; atrasada: boolean };
};

export const nomesDosAmbientes = (p: Pedido) => p.ambientes.map((a) => ROTULO_AMBIENTE[a.tipo]).join(', ') || 'Ambiente a definir';

/** Só o que o card mostra, já em texto. */
export function cartaoDoFunil(e: Espaco, p: Pedido, agora: Date): CartaoDoFunil {
  const hoje = diaDe(agora), total = ultimaProposta(e, p.id)?.total;
  return {
    id: p.id, clienteId: p.clienteId, nome: acharCliente(e, p.clienteId).nome, canal: p.canal, etapa: p.etapa,
    ambientes: nomesDosAmbientes(p), proposta: situacaoProposta(e, p, agora),
    valor: total === undefined ? undefined : formatarMoeda(total),
    acao: p.proximaAcao && { texto: p.proximaAcao.texto, quando: formatarDia(p.proximaAcao.data, hoje), atrasada: p.proximaAcao.data < hoje },
  };
}
