'use server';

import { z } from 'zod';
import { ErroDeRegra } from '@/dominio/base';
import { FAIXA } from '@/dominio/medidas';
import { degrausDaTrena, type Degrau } from '@/dominio/trena';
import { confirmarMontagem as confirmar, salvarDesenho as salvar } from '@/dominio/montagem';
import { custoDoDesenho, precoDoDesenho } from '@/dominio/preco';
import type { Resultado } from '@/dominio/resultado';
import { ACABAMENTOS, CORES, EsquemaDesenho, ESTILOS, MADEIRAS, TAMPOS, TIPOS_AMBIENTE, type Desenho as TipoDesenho } from '@/esquemas/espaco';
import { alterar, carregar } from '@/servidor/espaco';

const Id = z.string().min(1).max(80);
const Montagem = z.object({
  pedidoId: Id, ambienteId: Id.optional(), tipo: z.enum(TIPOS_AMBIENTE),
  largura: z.int().min(FAIXA.largura.min).max(FAIXA.largura.max).optional(), altura: z.int().min(FAIXA.altura.min).max(FAIXA.altura.max).optional(),
  itens: z.array(z.enum(['ilha', 'gavetas', 'torre', 'espelho', 'nicho', 'mesa', 'comoda', 'cama', 'painel'])).max(9),
  acabamento: z.enum(ACABAMENTOS).optional(), cor: z.enum(CORES).optional(), madeira: z.enum(MADEIRAS).optional(), tampo: z.enum(TAMPOS).optional(), estilo: z.enum(ESTILOS).optional(), valor: z.int().nonnegative().optional(), prazo: z.iso.date().optional(),
});
const Desenho = z.object({ pedidoId: Id, ambienteId: Id, desenho: EsquemaDesenho });

function ler<T extends z.ZodType>(esquema: T, dados: unknown): z.output<T> {
  const lido = esquema.safeParse(dados);
  if (!lido.success) throw new ErroDeRegra(`Confira as medidas: largura ${FAIXA.largura.texto}, altura ${FAIXA.altura.texto}.`);
  return lido.data;
}
export async function confirmarMontagem(dados: z.input<typeof Montagem>): Promise<Resultado> {
  return alterar((e, ctx) => confirmar(e, ctx, ler(Montagem, dados)));
}
export async function salvarDesenho(dados: z.input<typeof Desenho>): Promise<Resultado> {
  return alterar((e, ctx) => salvar(e, ctx, ler(Desenho, dados)));
}

export type Precificacao = { preco: number; /** Só para o Nivaldo. */ interno?: { custo: number; margem: number } };
/** O custo nunca sai do servidor para a Rute. */
export async function precificar(dados: z.input<typeof EsquemaDesenho>): Promise<Precificacao | null> {
  const { espaco, perfil } = await carregar(), lido = EsquemaDesenho.safeParse(dados);
  if (!lido.success) return null;
  const preco = precoDoDesenho(lido.data, espaco.loja), custo = Math.round(custoDoDesenho(lido.data, espaco.loja.precos));
  return { preco, interno: perfil === 'nivaldo' ? { custo, margem: Math.round((1 - custo / preco) * 100) } : undefined };
}
export async function medirTrena(dados: { pedidoId: string; ambienteId: string; protegidos: string[]; jeito: Pick<TipoDesenho, 'estilo' | 'cor' | 'madeira'> }): Promise<Degrau[]> {
  const { espaco } = await carregar(), { pedidoId, ambienteId, protegidos, jeito } = z.object({ pedidoId: Id, ambienteId: Id, protegidos: z.array(Id).max(2), jeito: z.object({ estilo: z.enum(ESTILOS), cor: z.enum(CORES), madeira: z.enum(MADEIRAS) }) }).parse(dados);
  const projeto = espaco.pedidos.find((p) => p.id === pedidoId)?.ambientes.find((a) => a.id === ambienteId)?.projeto;
  return projeto ? degrausDaTrena({ ...projeto.original, ...jeito }, espaco.loja, protegidos) : [];
}
