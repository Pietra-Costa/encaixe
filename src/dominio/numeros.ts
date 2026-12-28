import type { Espaco } from '@/esquemas/espaco';
import { diaDe } from './datas';
import { propostaVisivel, totalDaProposta } from './proposta';

/** RN-52 a RN-54 */
export function numerosDoFunil(e: Espaco, agora: Date) {
  const hoje = diaDe(agora);
  const comEnvio = new Set(e.propostas.filter((p) => p.situacao !== 'rascunho').map((p) => p.pedidoId));
  const aprovados = new Set(e.propostas.filter((p) => p.situacao === 'aprovada').map((p) => p.pedidoId));
  const emAberto = e.pedidos.filter((p) => !p.perda && (p.etapa === 'proposta_enviada' || p.etapa === 'em_conversa'));
  return {
    atrasadas: e.pedidos.filter((p) => p.proximaAcao && p.proximaAcao.data < hoje).length,
    valorEmAberto: emAberto.reduce((s, p) => { const x = propostaVisivel(e, p.id); return s + (x ? totalDaProposta(e, x) : 0); }, 0),
    conversao: comEnvio.size ? Math.round((aprovados.size / comEnvio.size) * 100) : null,
  };
}
