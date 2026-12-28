import { describe, expect, it } from 'vitest';
import { criarCliente, criarPedido, editarCliente, excluirCliente, excluirPedido, salvarAmbiente } from '@/dominio/cadastro';
import { acharCliente, acharPedido, ErroDeRegra } from '@/dominio/base';
import { contexto, HOJE, novoEspaco } from './apoio';

const cliente = { nome: 'Teste', canal: 'balcao' as const, whatsapp: '(11) 90000-0099', naoContatar: false };
const novo = (extra = {}) => ({ cliente: { ...cliente, ...extra }, pedido: {}, ambientes: ['cozinha' as const] });

describe('criar cliente', () => {
  it('RN-02: exige um contato', () => {
    expect(() => criarCliente(novoEspaco(), contexto(), novo({ whatsapp: undefined }))).toThrow('WhatsApp ou o e-mail');
    expect(() => criarCliente(novoEspaco(), contexto(), novo({ whatsapp: undefined, email: 't@example.com' }))).not.toThrow();
  });
  it('RN-03: avisa sobre contato repetido, mesmo escrito de outro jeito', () => {
    const e = novoEspaco();
    for (const extra of [{ whatsapp: '+55 11 90000 0001' }, { whatsapp: undefined, email: ' ANA.Ribeiro@Example.com ' }]) {
      try { criarCliente(e, contexto(), novo(extra)); expect.unreachable(); }
      catch (erro) { expect((erro as ErroDeRegra).detalhe.duplicadoId).toBe('ana'); }
    }
    expect(e.clientes).toHaveLength(16);
    criarCliente(e, contexto(), { ...novo({ whatsapp: '11900000001' }), mesmoAssim: true });
    expect(e.clientes).toHaveLength(17);
  });
  it('RN-05 e RN-16: abre pedido com responsável e ação para hoje', () => {
    const e = novoEspaco(), id = criarCliente(e, contexto('nivaldo'), novo());
    expect(e.pedidos.find((p) => p.clienteId === id)).toMatchObject({ responsavel: 'nivaldo', etapa: 'entendendo', proximaAcao: { texto: 'Responder o cliente', data: HOJE } });
  });
});

describe('editar e excluir', () => {
  it('editar não acusa o próprio contato como repetido', () => {
    const e = novoEspaco();
    editarCliente(e, contexto(), { id: 'ana', dados: { ...acharCliente(e, 'ana'), bairro: 'Saúde' } });
    expect(acharCliente(e, 'ana').bairro).toBe('Saúde');
  });
  it('RN-10: só o Nivaldo exclui, e tudo do cliente some', () => {
    const e = novoEspaco();
    expect(() => excluirCliente(e, contexto('rute'), 'lucia')).toThrow('Nivaldo');
    excluirCliente(e, contexto('nivaldo'), 'lucia');
    expect(JSON.stringify(e)).not.toContain('lucia');
  });
  it('RN-66: pedido com proposta aprovada não é excluído', () => {
    const e = novoEspaco();
    expect(() => excluirPedido(e, contexto(), 'p-sonia')).toThrow('aprovada');
    excluirPedido(e, contexto(), 'p-rafael');
    expect(e.propostas.some((p) => p.pedidoId === 'p-rafael')).toBe(false);
  });
  it('um cliente pode ter vários pedidos', () => {
    const e = novoEspaco();
    criarPedido(e, contexto(), { clienteId: 'sonia', dados: {}, ambientes: [] });
    expect(e.pedidos.filter((p) => p.clienteId === 'sonia')).toHaveLength(2);
  });
});

describe('RN-07: conferência de medida', () => {
  const largura = (valor: number) => ({ tipo: 'quarto' as const, naoPodeFaltar: [], largura: { valor, conferida: true } });
  it('mudar uma medida conferida exige conferir de novo', () => {
    const e = novoEspaco(), alvo = { pedidoId: 'p-lucia', id: 'a-lucia-1' }, atual = () => acharPedido(e, 'p-lucia').ambientes[0]?.largura;
    salvarAmbiente(e, contexto(), { ...alvo, dados: largura(3600) });
    expect(atual()?.origem).toBe('loja');
    salvarAmbiente(e, contexto(), { ...alvo, dados: largura(3500) });
    expect(atual()).toEqual({ valor: 3500, origem: 'cliente' });
    salvarAmbiente(e, contexto(), { ...alvo, dados: largura(3500) });
    expect(atual()?.origem).toBe('loja');
  });
  it('RN-88: a pasta recusa parede impossível', () => {
    const e = novoEspaco(), salvar = (dados: object) => () => salvarAmbiente(e, contexto(), { pedidoId: 'p-lucia', id: 'a-lucia-1', dados: { ...largura(3600), ...dados } });
    for (const valor of [200, 1799, 4501]) expect(salvar({ altura: { valor, conferida: false } })).toThrow('entre 1,80 e 4,50 m');
    for (const valor of [300, 12001]) expect(salvar({ largura: { valor, conferida: false } })).toThrow('entre 0,50 e 12 m');
    expect(salvar({ altura: { valor: 1800, conferida: false } })).not.toThrow();
  });
  it('RN-89: salvar a medida provisória confirma e libera a proposta', () => {
    const e = novoEspaco(), a = acharPedido(e, 'p-lucia').ambientes[0]!;
    a.altura = { valor: 2600, origem: 'provisoria' };
    salvarAmbiente(e, contexto(), { pedidoId: 'p-lucia', id: a.id, dados: { ...largura(3600), altura: { valor: 2600, conferida: false } } });
    expect(acharPedido(e, 'p-lucia').ambientes[0]?.altura).toEqual({ valor: 2600, origem: 'cliente' });
  });
});
