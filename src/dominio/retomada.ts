import type { Espaco, TipoAmbiente } from '@/esquemas/espaco';
import { acharCliente } from './base';
import { ACAO_RETOMAR, esperandoDesde, pedidoAtual } from './conversa';
import { diaDe } from './datas';
import { situacaoProposta } from './proposta';

const DO_AMBIENTE: Record<TipoAmbiente, string> = { cozinha: 'da sua cozinha', quarto: 'do seu quarto', sala: 'da sua sala', banheiro: 'do seu banheiro', lavanderia: 'da sua lavanderia', escritorio: 'do seu escritório' };

/** RN-78: quando está na hora de voltar a falar, a mensagem já vem escrita conforme o que aconteceu com a proposta. */
export function mensagemDeRetomada(e: Espaco, clienteId: string, agora: Date): string | null {
  const c = acharCliente(e, clienteId), p = pedidoAtual(e, clienteId);
  if (!p || c.naoContatar || p.etapa === 'fechado' || esperandoDesde(e, clienteId)) return null;
  if (p.proximaAcao?.texto !== ACAO_RETOMAR || p.proximaAcao.data > diaDe(agora)) return null;
  const nome = c.nome.split(' ')[0], de = p.ambientes.length === 1 ? DO_AMBIENTE[p.ambientes[0]!.tipo] : 'do seu projeto';
  switch (situacaoProposta(e, p, agora)) {
    case 'vencida': return `Oi, ${nome}! A proposta ${de} venceu, mas eu consigo atualizar para você. Ainda faz sentido?`;
    case 'enviada': return `Oi, ${nome}! O link com o projeto ${de} abriu direitinho aí? Dá para girar o 3D e ver as medidas. Qualquer dúvida, é só me chamar.`;
    case 'aberta': return `Oi, ${nome}! Conseguiu ver o projeto ${de} com calma? Se quiser trocar algo ou chegar em outro valor, eu refaço para você.`;
    default: return `Oi, ${nome}! Ainda estou com o projeto ${de} aqui. Quer que eu continue?`;
  }
}
