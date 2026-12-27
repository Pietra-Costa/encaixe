import type { Ambiente, Desenho, Espaco, TipoAmbiente } from '@/esquemas/espaco';
import { acharPedido, ErroDeRegra, registrar, type Contexto } from './base';
import { avancarSePuder } from './funil';
import { emLista, naoDesenhoDoPedido } from './naoDesenho';
import { montarProjeto, problemasDoProjeto, semOriginal, type Entrada, type ItemPedido } from './projeto';
import { ROTULO_AMBIENTE } from './rotulos';

/** Medida usada só para desenhar enquanto a de verdade não chega (RN-39). */
export const PROVISORIA = { altura: 2600, largura: { cozinha: 3000, quarto: 3000, sala: 3000, banheiro: 1400, lavanderia: 1600, escritorio: 2000 } } as const;

export type Montagem = { pedidoId: string; ambienteId?: string; tipo: TipoAmbiente; largura?: number; altura?: number; itens: ItemPedido[]; valor?: number; prazo?: string } & Pick<Entrada, 'acabamento' | 'cor' | 'madeira' | 'tampo' | 'estilo'>;

export const desenharMontagem = (m: Omit<Montagem, 'pedidoId'>) =>
  montarProjeto({ ...m, largura: m.largura ?? PROVISORIA.largura[m.tipo], altura: m.altura ?? PROVISORIA.altura });

/** RN-38: só roda depois que a loja confirma as sugestões. */
export function confirmarMontagem(e: Espaco, ctx: Contexto, m: Montagem): string {
  const p = acharPedido(e, m.pedidoId), atual = p.ambientes.find((a) => a.id === m.ambienteId);
  const medida = (nome: 'largura' | 'altura', valor: number | undefined, provisorio: number) => {
    if (valor === undefined) return { valor: provisorio, origem: 'provisoria' as const };
    return atual?.[nome]?.valor === valor && atual[nome].origem !== 'provisoria' ? atual[nome] : { valor, origem: 'cliente' as const };
  };
  const ambiente: Ambiente = {
    ...(atual ?? { id: ctx.novoId(), naoPodeFaltar: [] }), tipo: m.tipo, projeto: desenharMontagem(m),
    largura: medida('largura', m.largura, PROVISORIA.largura[m.tipo]), altura: medida('altura', m.altura, PROVISORIA.altura),
  };
  if (atual) p.ambientes[p.ambientes.indexOf(atual)] = ambiente;
  else {
    if (p.ambientes.length >= 10) throw new ErroDeRegra('Cada pedido aceita até 10 ambientes.');
    p.ambientes.push(ambiente);
  }
  if (m.valor !== undefined) p.valorPretendido = m.valor;
  if (m.prazo) p.prazo = m.prazo;
  avancarSePuder(e, p);
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId: p.id }, `Montou o projeto: ${ROTULO_AMBIENTE[m.tipo].toLowerCase()}`);
  // RN-39: o que ficou fora do desenho não some. Uma vez basta.
  const fora = naoDesenhoDoPedido(e, p), nota = `Conferir com o cliente, fora do 3D e do preço: ${emLista(fora)}`;
  if (fora.length && !e.eventos.some((x) => x.pedidoId === p.id && x.texto === nota)) registrar(e, ctx, { clienteId: p.clienteId, pedidoId: p.id }, nota);
  return ambiente.id;
}

export function salvarDesenho(e: Espaco, ctx: Contexto, { pedidoId, ambienteId, desenho }: { pedidoId: string; ambienteId: string; desenho: Desenho }) {
  const p = acharPedido(e, pedidoId), a = p.ambientes.find((x) => x.id === ambienteId);
  if (!a?.projeto || !a.largura) throw new ErroDeRegra('Monte o projeto antes de editar.');
  const problemas = problemasDoProjeto(desenho.modulos, a.largura.valor);
  if (problemas.length) throw new ErroDeRegra(`${problemas[0]}. Ajuste antes de salvar.`);
  a.projeto = { ...semOriginal(desenho), original: a.projeto.original };
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `Alterou o projeto: ${ROTULO_AMBIENTE[a.tipo].toLowerCase()}`);
}
