import type { Compra, Espaco, Fornecedor, Material, Pedido, Unidade } from '@/esquemas/espaco';
import { acharCliente, ErroDeRegra, registrar, type Contexto } from './base';
import { diaDe, somarDias } from './datas';
import { formatarQuantidade, listaDeMaterial, type ItemDaLista } from './lista';
import { desenhosVendidos } from './proposta';

const arredondar = (n: number) => Math.round(n * 10) / 10;
export type SituacaoEstoque = 'falta' | 'a_caminho' | 'repor' | 'ok' | 'zerado';
export const ROTULO_ESTOQUE: Record<SituacaoEstoque, string> = { falta: 'Falta comprar', a_caminho: 'A caminho', repor: 'Abaixo do mínimo', ok: 'Tem', zerado: 'Não tem' };
export type LinhaEstoque = { chave: string; nome: string; unidade: Unidade; material?: Material; estoque: number; minimo: number; reservado: number; aCaminho: number; comprar: number; situacao: SituacaoEstoque; para: string[]; fornecedorId?: string };

/** Vendidos que ainda não começaram: o material deles está prometido (RN-69). */
export const pedidosQueReservam = (e: Espaco) => e.pedidos.filter((p) => p.etapa === 'fechado' && p.entrega?.etapa === 'conferencia');
export const materialDoPedido = (e: Espaco, p: Pedido): ItemDaLista[] => listaDeMaterial(desenhosVendidos(e, p));

/** Quem já vende este item ou, na falta, quem vende algo do mesmo grupo. */
function fornecedorDe(e: Espaco, chave: string): string | undefined {
  const grupo = `${chave.split(':')[0]}:`, igual = e.materiais.find((m) => m.chave === chave)?.fornecedorId;
  return igual ?? (grupo === 'manual:' ? undefined : e.materiais.find((m) => m.chave.startsWith(grupo) && m.fornecedorId)?.fornecedorId);
}

/** RN-70: o que tem, o que está prometido, o que vem vindo e o que falta comprar. */
export function linhasDoEstoque(e: Espaco): LinhaEstoque[] {
  const linhas = new Map<string, LinhaEstoque>();
  const linha = (i: Pick<ItemDaLista, 'chave' | 'nome' | 'unidade'>) => {
    if (!linhas.has(i.chave)) linhas.set(i.chave, { chave: i.chave, nome: i.nome, unidade: i.unidade, estoque: 0, minimo: 0, reservado: 0, aCaminho: 0, comprar: 0, situacao: 'ok', para: [], fornecedorId: fornecedorDe(e, i.chave) });
    return linhas.get(i.chave)!;
  };
  for (const m of e.materiais) Object.assign(linha(m), { material: m, estoque: m.estoque, minimo: m.minimo });
  for (const p of pedidosQueReservam(e)) for (const i of materialDoPedido(e, p)) { const l = linha(i); l.reservado = arredondar(l.reservado + i.quantidade); l.para.push(acharCliente(e, p.clienteId).nome); }
  for (const c of e.compras) if (c.situacao === 'pedida') for (const i of c.itens) { const l = linha(i); l.aCaminho = arredondar(l.aCaminho + i.quantidade); }
  const ordem: SituacaoEstoque[] = ['falta', 'a_caminho', 'repor', 'ok', 'zerado'];
  for (const l of linhas.values()) {
    l.comprar = Math.max(0, arredondar(l.reservado + l.minimo - l.estoque - l.aCaminho));
    l.situacao = l.reservado > l.estoque + l.aCaminho ? 'falta' : l.reservado > l.estoque ? 'a_caminho' : l.comprar > 0 ? 'repor' : l.estoque > 0 ? 'ok' : 'zerado';
  }
  return [...linhas.values()].sort((a, b) => ordem.indexOf(a.situacao) - ordem.indexOf(b.situacao) || a.nome.localeCompare(b.nome, 'pt-BR'));
}

export type Sugestao = { fornecedor?: Fornecedor; itens: (ItemDaLista & { urgente: boolean })[] };
/** RN-71: um pedido por fornecedor, com tudo o que falta. */
export function comprasSugeridas(e: Espaco): Sugestao[] {
  const grupos = new Map<string, Sugestao>();
  for (const l of linhasDoEstoque(e)) {
    if (l.comprar <= 0) continue;
    const fornecedor = e.fornecedores.find((f) => f.id === l.fornecedorId), id = fornecedor?.id ?? '';
    if (!grupos.has(id)) grupos.set(id, { fornecedor, itens: [] });
    grupos.get(id)!.itens.push({ chave: l.chave, nome: l.nome, unidade: l.unidade, quantidade: l.comprar, urgente: l.situacao === 'falta' });
  }
  return [...grupos.values()];
}
export function textoDaCompra(loja: string, f: Pick<Fornecedor, 'nome' | 'prazoDias'>, itens: ItemDaLista[]): string {
  return `Olá, ${f.nome}! Aqui é da ${loja}. Preciso de:\n${itens.map((i) => `- ${i.nome}: ${formatarQuantidade(i.quantidade, i.unidade)}`).join('\n')}\nConsegue entregar em ${f.prazoDias === 1 ? '1 dia' : `${f.prazoDias} dias`}?`;
}

/** RN-72: sem material, a produção não começa. */
export function materialQueFalta(e: Espaco, p: Pedido): string[] {
  return materialDoPedido(e, p).flatMap((i) => {
    const falta = arredondar(i.quantidade - (e.materiais.find((m) => m.chave === i.chave)?.estoque ?? 0));
    return falta > 0 ? [`${i.nome}: ${formatarQuantidade(falta, i.unidade)}`] : [];
  });
}
export function baixarMaterial(e: Espaco, p: Pedido) {
  for (const i of materialDoPedido(e, p)) { const m = e.materiais.find((x) => x.chave === i.chave); if (m) m.estoque = Math.max(0, arredondar(m.estoque - i.quantidade)); }
}

export type DadosMaterial = Pick<Material, 'nome' | 'unidade' | 'estoque' | 'minimo' | 'fornecedorId'>;
export function salvarMaterial(e: Espaco, ctx: Contexto, { chave, dados }: { chave?: string; dados: DadosMaterial }) {
  if (dados.fornecedorId) acharFornecedor(e, dados.fornecedorId);
  const atual = chave ? e.materiais.find((m) => m.chave === chave) : undefined, id = ctx.novoId();
  if (e.materiais.some((m) => m !== atual && m.nome.toLowerCase() === dados.nome.toLowerCase())) throw new ErroDeRegra(`Já existe um material chamado ${dados.nome}.`);
  // Nome e unidade dos itens dos projetos vêm da lista de material e não mudam.
  if (atual) Object.assign(atual, atual.chave.startsWith('manual:') ? dados : { estoque: dados.estoque, minimo: dados.minimo, fornecedorId: dados.fornecedorId });
  else e.materiais.push({ id, chave: chave ?? `manual:${id}`, ...dados });
}
export function excluirMaterial(e: Espaco, chave: string) {
  if (!e.materiais.some((m) => m.chave === chave)) throw new ErroDeRegra('Este material não existe mais.');
  if (e.compras.some((c) => c.situacao === 'pedida' && c.itens.some((i) => i.chave === chave))) throw new ErroDeRegra('Há uma compra deste material a caminho.');
  e.materiais = e.materiais.filter((m) => m.chave !== chave);
}

export function acharFornecedor(e: Espaco, id: string): Fornecedor {
  const f = e.fornecedores.find((x) => x.id === id);
  if (!f) throw new ErroDeRegra('Este fornecedor não existe mais.');
  return f;
}
export type DadosFornecedor = Omit<Fornecedor, 'id' | 'mensagens'>;
export function salvarFornecedor(e: Espaco, ctx: Contexto, { id, dados }: { id?: string; dados: DadosFornecedor }) {
  if (!dados.whatsapp && !dados.email) throw new ErroDeRegra('Preencha o WhatsApp ou o e-mail.');
  if (id) Object.assign(acharFornecedor(e, id), dados); else e.fornecedores.push({ id: ctx.novoId(), mensagens: [], ...dados });
}
export function excluirFornecedor(e: Espaco, id: string) {
  acharFornecedor(e, id);
  if (e.compras.some((c) => c.fornecedorId === id && c.situacao === 'pedida')) throw new ErroDeRegra('Há uma compra a caminho deste fornecedor. Receba ou cancele antes.');
  e.fornecedores = e.fornecedores.filter((f) => f.id !== id);
  e.compras = e.compras.filter((c) => c.fornecedorId !== id);
  for (const m of e.materiais) if (m.fornecedorId === id) delete m.fornecedorId;
}
export function conversarComFornecedor(e: Espaco, ctx: Contexto, { fornecedorId, texto, autor }: { fornecedorId: string; texto: string; autor: 'loja' | 'fornecedor' }) {
  acharFornecedor(e, fornecedorId).mensagens.push({ id: ctx.novoId(), autor, texto, data: ctx.agora.toISOString() });
}

export function pedirCompra(e: Espaco, ctx: Contexto, { fornecedorId, itens, texto }: { fornecedorId: string; itens: Compra['itens']; texto: string }): string {
  const f = acharFornecedor(e, fornecedorId), id = ctx.novoId();
  if (!itens.length) throw new ErroDeRegra('Escolha pelo menos um item.');
  e.compras.push({ id, fornecedorId, situacao: 'pedida', criadaEm: ctx.agora.toISOString(), previsao: somarDias(diaDe(ctx.agora), f.prazoDias), itens });
  conversarComFornecedor(e, ctx, { fornecedorId, texto, autor: 'loja' });
  return id;
}
/** RN-73: receber soma ao estoque, uma vez só. */
export function encerrarCompra(e: Espaco, ctx: Contexto, { id, recebida }: { id: string; recebida: boolean }) {
  const c = e.compras.find((x) => x.id === id);
  if (c?.situacao !== 'pedida') throw new ErroDeRegra('Esta compra já foi encerrada.');
  c.situacao = recebida ? 'recebida' : 'cancelada';
  if (!recebida) return;
  for (const i of c.itens) {
    const m = e.materiais.find((x) => x.chave === i.chave);
    if (m) m.estoque = arredondar(m.estoque + i.quantidade);
    else e.materiais.push({ id: ctx.novoId(), chave: i.chave, nome: i.nome, unidade: i.unidade, estoque: i.quantidade, minimo: 0, fornecedorId: c.fornecedorId });
  }
  for (const p of pedidosQueReservam(e)) if (materialDoPedido(e, p).some((i) => c.itens.some((x) => x.chave === i.chave)) && !materialQueFalta(e, p).length) registrar(e, ctx, { clienteId: p.clienteId, pedidoId: p.id }, 'Material completo para produzir');
}
