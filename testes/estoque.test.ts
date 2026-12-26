import { describe, expect, it } from 'vitest';
import { avancarEntrega } from '@/dominio/entrega';
import { comprasSugeridas, encerrarCompra, excluirFornecedor, linhasDoEstoque, materialDoPedido, materialQueFalta, pedirCompra, salvarMaterial, textoDaCompra } from '@/dominio/estoque';
import { custoUnitario, listaDeMaterial } from '@/dominio/lista';
import { montarProjeto } from '@/dominio/projeto';
import { acharPedido } from '@/dominio/base';
import { contexto, novoEspaco } from './apoio';

describe('lista de material', () => {
  const d = montarProjeto({ tipo: 'cozinha', largura: 3200, altura: 2600, itens: ['ilha'], cor: 'verde' });
  it('soma as chapas do pedido antes de arredondar', () => {
    const um = listaDeMaterial([d]).find((i) => i.chave === 'chapa:laca:verde')!.quantidade, dois = listaDeMaterial([d, d]).find((i) => i.chave === 'chapa:laca:verde')!.quantidade;
    expect(dois).toBeLessThanOrEqual(um * 2);
    expect(Number.isInteger(dois)).toBe(true);
  });
  it('minimalista não gasta puxador e clássico gasta o dourado', () => {
    const chaves = (estilo: 'minimalista' | 'classico') => listaDeMaterial([{ ...d, estilo }]).map((i) => i.chave).filter((c) => c.startsWith('puxador'));
    expect([chaves('minimalista'), chaves('classico')]).toEqual([[], ['puxador:dourado']]);
  });
  it('todo item dos projetos tem preço na tabela', () => { const { loja } = novoEspaco(); for (const i of listaDeMaterial([d])) expect(custoUnitario(i.chave, loja.precos), i.chave).toBeGreaterThan(0); });
});

describe('estoque', () => {
  it('RN-69 a RN-72: a venda reserva, a compra repõe e a produção dá baixa', () => {
    const e = novoEspaco(), pedidoId = 'p-otavio', p = acharPedido(e, pedidoId);
    expect(materialQueFalta(e, p).length).toBeGreaterThan(0);
    expect(() => avancarEntrega(e, contexto(), { pedidoId })).toThrow('Falta material');
    expect(linhasDoEstoque(e)[0]).toMatchObject({ situacao: 'falta', para: ['Otávio Reis'] });

    for (const { fornecedor, itens } of comprasSugeridas(e)) if (fornecedor) pedirCompra(e, contexto(), { fornecedorId: fornecedor.id, itens: itens.map(({ chave, nome, unidade, quantidade }) => ({ chave, nome, unidade, quantidade })), texto: textoDaCompra('Prado', fornecedor, itens) });
    expect(linhasDoEstoque(e).filter((l) => l.situacao === 'falta')).toEqual([]);
    expect(comprasSugeridas(e).filter((s) => s.fornecedor)).toEqual([]);
    for (const c of e.compras.filter((x) => x.situacao === 'pedida')) encerrarCompra(e, contexto(), { id: c.id, recebida: true });
    expect(materialQueFalta(e, p)).toEqual([]);

    const branco = () => e.materiais.find((m) => m.chave === 'chapa:branco')!.estoque, antes = branco(), usa = materialDoPedido(e, p).find((i) => i.chave === 'chapa:branco')!.quantidade;
    avancarEntrega(e, contexto(), { pedidoId });
    expect(branco()).toBe(antes - usa);
    expect(linhasDoEstoque(e).every((l) => l.reservado === 0)).toBe(true);
  });
  it('RN-73: não recebe duas vezes, e cancelar não soma', () => {
    const e = novoEspaco(), estoque = () => e.materiais.find((m) => m.chave === 'chapa:branco')!.estoque, antes = estoque();
    encerrarCompra(e, contexto(), { id: 'c-1', recebida: true });
    expect(estoque()).toBe(antes + 3);
    expect(() => encerrarCompra(e, contexto(), { id: 'c-1', recebida: true })).toThrow('já foi encerrada');
    const f = novoEspaco();
    encerrarCompra(f, contexto(), { id: 'c-1', recebida: false });
    expect(f.materiais.find((m) => m.chave === 'chapa:branco')!.estoque).toBe(antes);
  });
  it('não apaga fornecedor com compra a caminho nem repete nome de material', () => {
    const e = novoEspaco();
    expect(() => excluirFornecedor(e, 'f-madeira')).toThrow('a caminho');
    expect(() => salvarMaterial(e, contexto(), { dados: { nome: 'cola de contato', unidade: 'un', estoque: 1, minimo: 0 } })).toThrow('Já existe');
  });
});
