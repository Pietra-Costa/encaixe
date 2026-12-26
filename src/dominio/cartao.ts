import type { Canal, Desenho, Espaco, Etapa, Pedido } from '@/esquemas/espaco';
import { acharCliente } from './base';
import { diaDe, formatarDia } from './datas';
import { equipeDoPedido, iniciais } from './equipe';
import { formatarMoeda } from './formato';
import { proximoPasso } from './funil';
import { semOriginal } from './projeto';
import { ambientesComProjeto, situacaoProposta, valorDoPedido, type SituacaoProposta } from './proposta';
import { ROTULO_AMBIENTE, ROTULO_ENTREGA } from './rotulos';

export type CartaoDoFunil = {
  id: string; clienteId: string; nome: string; canal: Canal; etapa: Etapa;
  ambientes: string; proposta: SituacaoProposta; centavos: number; valor?: string; falta?: string; entrega?: string;
  movel?: { desenho: Desenho; largura: number };
  equipe: { id: string; nome: string; iniciais: string }[];
  acao?: { texto: string; quando: string; atrasada: boolean };
};

export const nomesDosAmbientes = (p: Pedido) => p.ambientes.map((a) => ROTULO_AMBIENTE[a.tipo]).join(', ') || 'Ambiente a definir';

/** Só o que o card mostra, já em texto. */
export function cartaoDoFunil(e: Espaco, p: Pedido, agora: Date): CartaoDoFunil {
  const hoje = diaDe(agora), total = valorDoPedido(e, p), movel = ambientesComProjeto(p)[0];
  return {
    id: p.id, clienteId: p.clienteId, nome: acharCliente(e, p.clienteId).nome, canal: p.canal, etapa: p.etapa,
    ambientes: nomesDosAmbientes(p), proposta: situacaoProposta(e, p, agora), centavos: total ?? 0,
    falta: movel ? undefined : proximoPasso(e, p)?.faltas[0], entrega: p.entrega && ROTULO_ENTREGA[p.entrega.etapa],
    movel: movel && { desenho: semOriginal(movel.projeto), largura: movel.largura.valor },
    equipe: [...new Map(equipeDoPedido(e, p).map(({ pessoa }) => [pessoa.id, { id: pessoa.id, nome: pessoa.nome, iniciais: iniciais(pessoa.nome) }])).values()],
    valor: total === undefined ? undefined : formatarMoeda(total),
    acao: p.proximaAcao && { texto: p.proximaAcao.texto, quando: formatarDia(p.proximaAcao.data, hoje), atrasada: p.proximaAcao.data < hoje },
  };
}
