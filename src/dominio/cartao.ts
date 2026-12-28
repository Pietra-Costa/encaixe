import type { Canal, Desenho, Espaco, Etapa, Pedido } from '@/esquemas/espaco';
import { acharCliente } from './base';
import { conversaDe } from './conversa';
import { diaDe, formatarDia } from './datas';
import { equipeDoPedido, iniciais } from './equipe';
import { formatarMedida, formatarMoeda } from './formato';
import { proximoPasso } from './funil';
import { lerConversa, pegar } from './leitura';
import { origemDe } from './origem';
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

/** O que a conversa já contou de um pedido sem ambiente. Continua "a confirmar" até a loja montar o projeto (RN-38). */
export function lidoNaConversa(e: Espaco, p: Pedido, agora: Date): { ambientes: string; falta: string } | undefined {
  if (p.ambientes.length) return undefined;
  const mensagens = conversaDe(e, p.clienteId).filter((m) => !m.pedidoId || m.pedidoId === p.id), leitura = lerConversa(mensagens, agora);
  const tipo = pegar(leitura, 'ambiente'), largura = pegar(leitura, 'largura'), valor = pegar(leitura, 'valor');
  if (!tipo) return undefined;
  if (leitura.duvida.length) return { ambientes: leitura.duvida.map((t) => ROTULO_AMBIENTE[t]).join(' ou '), falta: 'Falta escolher o ambiente' };
  const uns = origemDe(leitura, mensagens, 'valor')?.incerta ? 'uns ' : '';
  return { ambientes: [ROTULO_AMBIENTE[tipo], largura && (leitura.paredes.length ? leitura.paredes.map((l) => formatarMedida(l)).join(' ou ') : formatarMedida(largura))].filter(Boolean).join(', '), falta: valor ? `Quer gastar ${uns}${formatarMoeda(valor)}, a confirmar` : 'Lido na conversa, a confirmar' };
}

/** Só o que o card mostra, já em texto. */
export function cartaoDoFunil(e: Espaco, p: Pedido, agora: Date): CartaoDoFunil {
  const hoje = diaDe(agora), total = valorDoPedido(e, p), movel = ambientesComProjeto(p)[0], lido = lidoNaConversa(e, p, agora);
  return {
    id: p.id, clienteId: p.clienteId, nome: acharCliente(e, p.clienteId).nome, canal: p.canal, etapa: p.etapa,
    ambientes: lido?.ambientes ?? nomesDosAmbientes(p), proposta: situacaoProposta(e, p, agora), centavos: total ?? 0,
    falta: movel ? undefined : lido?.falta ?? proximoPasso(e, p)?.faltas[0], entrega: p.entrega && ROTULO_ENTREGA[p.entrega.etapa],
    movel: movel && { desenho: semOriginal(movel.projeto), largura: movel.largura.valor },
    equipe: [...new Map(equipeDoPedido(e, p).map(({ pessoa }) => [pessoa.id, { id: pessoa.id, nome: pessoa.nome, iniciais: iniciais(pessoa.nome) }])).values()],
    valor: total === undefined ? undefined : formatarMoeda(total),
    acao: p.proximaAcao && { texto: p.proximaAcao.texto, quando: formatarDia(p.proximaAcao.data, hoje), atrasada: p.proximaAcao.data < hoje },
  };
}
