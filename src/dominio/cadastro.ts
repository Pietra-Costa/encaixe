import { conferirFaixa } from './medidas';
import type { Ambiente, Cliente, Espaco, Pedido, TipoAmbiente } from '@/esquemas/espaco';
import { acharCliente, acharPedido, ErroDeRegra, exigirNivaldo, registrar, type Contexto } from './base';
import { acharDuplicado } from './contato';
import { ACAO_RESPONDER } from './conversa';
import { diaDe } from './datas';
import { refazerProjeto } from './projeto';
import { ROTULO_AMBIENTE } from './rotulos';

export type DadosCliente = Omit<Cliente, 'id'>;
export type DadosPedido = Pick<Pedido, 'imovel' | 'situacao' | 'prazo' | 'valorPretendido' | 'quemDecide' | 'parceiroId'>;
/** indicadoPor é um nome novo, que passa a fazer parte da lista. */
type PedidoNovo = DadosPedido & { indicadoPor?: string };
type Medidas = Partial<Record<'largura' | 'altura' | 'profundidade', { valor: number; conferida: boolean }>>;
export type DadosAmbiente = Omit<Ambiente, 'id' | 'projeto' | 'largura' | 'altura' | 'profundidade'> & Medidas;

function validarContato(e: Espaco, dados: DadosCliente, opcoes: { ignorarId?: string; mesmoAssim?: boolean } = {}) {
  if (!dados.whatsapp && !dados.email) throw new ErroDeRegra('Preencha o WhatsApp ou o e-mail.');
  const igual = acharDuplicado(e.clientes, dados, opcoes.ignorarId);
  if (igual && !opcoes.mesmoAssim) throw new ErroDeRegra(`${igual.nome} já usa este contato. É a mesma pessoa?`, { duplicadoId: igual.id });
}

/** RN-02, RN-03, RN-05 e RN-16 */
export function criarCliente(e: Espaco, ctx: Contexto, entrada: { cliente: DadosCliente; pedido: PedidoNovo; ambientes: TipoAmbiente[]; mesmoAssim?: boolean; /** Uma conversa colada pode chegar sem telefone. */ semContato?: boolean }): string {
  if (!entrada.semContato || entrada.cliente.whatsapp) validarContato(e, entrada.cliente, { mesmoAssim: entrada.mesmoAssim });
  const id = ctx.novoId();
  e.clientes.push({ id, ...entrada.cliente });
  registrar(e, ctx, { clienteId: id, canal: entrada.cliente.canal }, 'Cadastrou o cliente');
  criarPedido(e, ctx, { clienteId: id, dados: entrada.pedido, ambientes: entrada.ambientes });
  return id;
}
export function editarCliente(e: Espaco, ctx: Contexto, { id, dados, mesmoAssim }: { id: string; dados: DadosCliente; mesmoAssim?: boolean }) {
  const c = acharCliente(e, id);
  validarContato(e, dados, { ignorarId: id, mesmoAssim });
  Object.assign(c, dados);
  registrar(e, ctx, { clienteId: id }, 'Atualizou o cadastro');
}
/** RN-10 */
export function excluirCliente(e: Espaco, ctx: Contexto, id: string) {
  exigirNivaldo(ctx, 'Excluir um cliente');
  acharCliente(e, id);
  const pedidos = new Set(e.pedidos.filter((p) => p.clienteId === id).map((p) => p.id));
  e.propostas = e.propostas.filter((p) => !pedidos.has(p.pedidoId));
  e.pedidos = e.pedidos.filter((p) => p.clienteId !== id);
  e.mensagens = e.mensagens.filter((m) => m.clienteId !== id);
  e.eventos = e.eventos.filter((v) => v.clienteId !== id);
  e.clientes = e.clientes.filter((c) => c.id !== id);
}

/** RN-86: o mesmo nome não entra duas vezes. */
function comIndicacao(e: Espaco, ctx: Contexto, { indicadoPor, ...dados }: PedidoNovo): DadosPedido {
  const nome = indicadoPor?.trim();
  if (!nome) return dados;
  const igual = e.parceiros.find((x) => x.nome.localeCompare(nome, 'pt-BR', { sensitivity: 'base' }) === 0);
  if (igual) return { ...dados, parceiroId: igual.id };
  const parceiro = { id: ctx.novoId(), nome, tipo: '' };
  e.parceiros.push(parceiro);
  return { ...dados, parceiroId: parceiro.id };
}
export function criarPedido(e: Espaco, ctx: Contexto, { clienteId, dados, ambientes }: { clienteId: string; dados: PedidoNovo; ambientes: TipoAmbiente[] }): string {
  const c = acharCliente(e, clienteId), id = ctx.novoId();
  e.pedidos.push({
    id, clienteId, canal: c.canal, responsavel: ctx.autor === 'nivaldo' ? 'nivaldo' : 'rute',
    equipe: { venda: ctx.autor === 'nivaldo' ? 'nivaldo' : 'rute' },
    etapa: ambientes.length ? 'entendendo' : 'chegou', criadoEm: ctx.agora.toISOString(), ...comIndicacao(e, ctx, dados),
    ambientes: ambientes.map((tipo) => ({ id: ctx.novoId(), tipo, naoPodeFaltar: [] })),
    proximaAcao: { texto: ACAO_RESPONDER, data: diaDe(ctx.agora) },
  });
  registrar(e, ctx, { clienteId, pedidoId: id }, 'Abriu um pedido');
  return id;
}
export function editarPedido(e: Espaco, ctx: Contexto, { id, dados }: { id: string; dados: PedidoNovo }) {
  const p = acharPedido(e, id);
  Object.assign(p, comIndicacao(e, ctx, dados));
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId: id }, 'Atualizou o pedido');
}
/** RN-66 */
export function excluirPedido(e: Espaco, ctx: Contexto, id: string) {
  const p = acharPedido(e, id);
  if (e.propostas.some((x) => x.pedidoId === id && x.situacao === 'aprovada')) throw new ErroDeRegra('Este pedido tem proposta aprovada e não pode ser excluído.');
  e.propostas = e.propostas.filter((x) => x.pedidoId !== id);
  e.pedidos = e.pedidos.filter((x) => x.id !== id);
  for (const m of e.mensagens) if (m.pedidoId === id) delete m.pedidoId;
  registrar(e, ctx, { clienteId: p.clienteId }, 'Excluiu um pedido');
}

/** RN-07: mudar uma medida já conferida derruba a conferência. RN-89: salvar uma provisória confirma a medida. */
export function salvarAmbiente(e: Espaco, ctx: Contexto, { pedidoId, id, dados }: { pedidoId: string; id?: string; dados: DadosAmbiente }): string {
  const p = acharPedido(e, pedidoId), atual = p.ambientes.find((a) => a.id === id);
  if (id && !atual) throw new ErroDeRegra('Este ambiente não existe mais.');
  const { largura, altura, profundidade, ...resto } = dados;
  conferirFaixa('largura', largura?.valor);
  conferirFaixa('altura', altura?.valor);
  const medida = (nome: keyof Medidas, nova: Medidas[keyof Medidas]) => {
    if (!nova) return undefined;
    const antes = atual?.[nome], mudou = antes?.origem === 'loja' && antes.valor !== nova.valor;
    if (nova.conferida && !mudou) return { valor: nova.valor, origem: 'loja' as const };
    return { valor: nova.valor, origem: 'cliente' as const };
  };
  const refeitas = { largura: medida('largura', largura), altura: medida('altura', altura) };
  const ambiente: Ambiente = { id: atual?.id ?? ctx.novoId(), ...resto, ...refeitas, profundidade: medida('profundidade', profundidade) };
  // O projeto acompanha a parede: medida nova, módulos redistribuídos.
  if (atual?.projeto && refeitas.largura && refeitas.altura) {
    const igual = atual.tipo === resto.tipo && atual.largura?.valor === refeitas.largura.valor && atual.altura?.valor === refeitas.altura.valor;
    ambiente.projeto = igual ? atual.projeto : refazerProjeto(atual.projeto, resto.tipo, refeitas.largura.valor, refeitas.altura.valor);
  }
  if (atual) p.ambientes[p.ambientes.indexOf(atual)] = ambiente;
  else {
    if (p.ambientes.length >= 10) throw new ErroDeRegra('Cada pedido aceita até 10 ambientes.');
    p.ambientes.push(ambiente);
  }
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `${atual ? 'Atualizou' : 'Adicionou'} o ambiente ${ROTULO_AMBIENTE[dados.tipo]}`);
  return ambiente.id;
}
export function excluirAmbiente(e: Espaco, ctx: Contexto, { pedidoId, id }: { pedidoId: string; id: string }) {
  const p = acharPedido(e, pedidoId), a = p.ambientes.find((x) => x.id === id);
  if (!a) throw new ErroDeRegra('Este ambiente não existe mais.');
  p.ambientes = p.ambientes.filter((x) => x.id !== id);
  registrar(e, ctx, { clienteId: p.clienteId, pedidoId }, `Excluiu o ambiente ${ROTULO_AMBIENTE[a.tipo]}`);
}
