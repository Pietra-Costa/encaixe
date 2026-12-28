import { PAPEIS, type Espaco, type Papel, type Pedido, type Pessoa } from '@/esquemas/espaco';
import { acharCliente, acharPedido, ErroDeRegra, registrar, type Contexto } from './base';
import { diaDe, formatarData, somarDias } from './datas';
import { ROTULO_AMBIENTE, ROTULO_PAPEL } from './rotulos';

/** Quem entra no app não pode sair da equipe. */
export const PESSOAS_FIXAS = ['rute', 'nivaldo'];
export const iniciais = (nome: string) => nome.split(/\s+/).filter(Boolean).map((p) => p[0]!.toUpperCase()).filter((_, i, l) => i === 0 || i === l.length - 1).join('');
export type NaEquipe = { papel: Papel; pessoa: Pessoa };
export const equipeDoPedido = (e: Espaco, p: Pedido): NaEquipe[] => PAPEIS.flatMap((papel) => { const pessoa = e.equipe.find((x) => x.id === p.equipe[papel]); return pessoa ? [{ papel, pessoa }] : []; });
export const pedidosDaPessoa = (e: Espaco, id: string) => e.pedidos.filter((p) => p.entrega?.etapa !== 'concluido' && !p.perda && Object.values(p.equipe).includes(id));

export function salvarPessoa(e: Espaco, ctx: Contexto, { id, dados }: { id?: string; dados: Omit<Pessoa, 'id'> }) {
  if (!id) { e.equipe.push({ id: ctx.novoId(), ...dados }); return; }
  const p = e.equipe.find((x) => x.id === id);
  if (!p) throw new ErroDeRegra('Esta pessoa não está mais na equipe.');
  Object.assign(p, dados);
}
export function excluirPessoa(e: Espaco, id: string) {
  if (PESSOAS_FIXAS.includes(id)) throw new ErroDeRegra('Rute e Nivaldo usam o app e não podem sair da equipe.');
  e.equipe = e.equipe.filter((p) => p.id !== id);
  for (const p of e.pedidos) for (const papel of PAPEIS) if (p.equipe[papel] === id) delete p.equipe[papel];
}
/** RN-74 */
export function definirEquipe(e: Espaco, ctx: Contexto, { pedidoId, equipe }: { pedidoId: string; equipe: Pedido['equipe'] }) {
  const p = acharPedido(e, pedidoId), nomes: string[] = [];
  for (const papel of PAPEIS) {
    const pessoa = e.equipe.find((x) => x.id === equipe[papel]);
    if (equipe[papel] && !pessoa) throw new ErroDeRegra('Uma das pessoas escolhidas saiu da equipe.');
    if (pessoa && p.equipe[papel] !== pessoa.id) nomes.push(`${ROTULO_PAPEL[papel].toLowerCase()} com ${pessoa.nome}`);
  }
  p.equipe = equipe;
  if (nomes.length) registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `Definiu a equipe: ${nomes.join(', ')}`);
}
export function marcarMedicao(e: Espaco, ctx: Contexto, { pedidoId, data }: { pedidoId: string; data: string }) {
  const p = acharPedido(e, pedidoId);
  if (data < diaDe(ctx.agora)) throw new ErroDeRegra('A visita não pode ficar no passado.');
  p.medicao = data;
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `Marcou a visita de medição para ${formatarData(data)}`);
}

export type Compromisso = { dia: string; tipo: 'medicao' | 'entrega' | 'montagem' | 'chegada'; titulo: string; onde?: string; pessoa?: Pessoa; clienteId?: string; conflito: boolean };
export const ROTULO_COMPROMISSO = { medicao: 'Medição', entrega: 'Entrega', montagem: 'Montagem', chegada: 'Chega material' } as const;
/** RN-75: visitas, entregas, montagens e chegada de material, dia a dia. */
export function agenda(e: Espaco, inicio: string, dias = 7): { dia: string; itens: Compromisso[] }[] {
  const itens: Compromisso[] = [];
  for (const p of e.pedidos.filter((x) => !x.perda)) {
    const c = acharCliente(e, p.clienteId), quem = (papel: Papel) => e.equipe.find((x) => x.id === p.equipe[papel]);
    const por = (dia: string | undefined, tipo: Compromisso['tipo'], papel: Papel) => { if (dia) itens.push({ dia, tipo, titulo: `${c.nome}, ${p.ambientes.map((a) => ROTULO_AMBIENTE[a.tipo].toLowerCase()).join(', ') || 'ambiente a definir'}`, onde: [c.bairro, c.cidade].filter(Boolean).join(', ') || undefined, pessoa: quem(papel), clienteId: c.id, conflito: false }); };
    por(p.medicao, 'medicao', 'projeto'); por(p.entrega?.dataEntrega, 'entrega', 'montagem'); por(p.entrega?.dataMontagem, 'montagem', 'montagem');
  }
  for (const c of e.compras) if (c.situacao === 'pedida') itens.push({ dia: c.previsao, tipo: 'chegada', titulo: e.fornecedores.find((f) => f.id === c.fornecedorId)?.nome ?? 'Fornecedor', onde: c.itens.map((i) => i.nome).join(', '), conflito: false });
  // A mesma pessoa em duas casas no mesmo dia merece um aviso.
  for (const a of itens) a.conflito = Boolean(a.pessoa) && itens.some((b) => b !== a && b.dia === a.dia && b.pessoa === a.pessoa && b.clienteId !== a.clienteId);
  return Array.from({ length: dias }, (_, i) => { const dia = somarDias(inicio, i); return { dia, itens: itens.filter((x) => x.dia === dia) }; });
}
