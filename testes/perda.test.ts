import { describe, expect, it } from 'vitest';
import { filtrarClientes } from '@/dominio/busca';
import { colarConversa } from '@/dominio/colar';
import { pedidoAtual, receberDoCliente } from '@/dominio/conversa';
import { agenda } from '@/dominio/equipe';
import { acoesDeHoje, concluirAcao, moverPedido } from '@/dominio/funil';
import { numerosDoFunil } from '@/dominio/numeros';
import { marcarPerda, perdasPorMotivo, reabrirPerdido, vendasPerdidas } from '@/dominio/perda';
import { valorDoPedido } from '@/dominio/proposta';
import { aprovarProposta, salvarProposta } from '@/dominio/venda';
import { vistaDaProposta } from '@/dominio/vista';
import { AGORA, contexto, HOJE, novoEspaco } from './apoio';

const perder = (e: ReturnType<typeof novoEspaco>, pedidoId = 'p-lucia') => marcarPerda(e, contexto(), { pedidoId, motivo: 'outra_loja', detalhe: 'Responderam antes' });
const pedido = (e: ReturnType<typeof novoEspaco>, id = 'p-lucia') => e.pedidos.find((p) => p.id === id)!;

describe('RN-81: venda que não fechou', () => {
  it('guarda motivo, valor e dia, e lembra a etapa', () => {
    const e = novoEspaco(), valor = valorDoPedido(e, pedido(e));
    perder(e);
    expect(pedido(e)).toMatchObject({ etapa: 'proposta_enviada', perda: { motivo: 'outra_loja', detalhe: 'Responderam antes', valor, data: HOJE } });
    expect(pedido(e).proximaAcao).toBeUndefined();
    expect(e.eventos.at(-1)!.texto).toBe('Não fechou: Fechou com outra loja. Responderam antes');
  });
  it('sem projeto, usa o valor que a pessoa queria gastar', () => {
    const e = novoEspaco(), p = pedido(e, 'p-ana');
    p.valorPretendido = 1_500_000; perder(e, 'p-ana');
    expect(p.perda?.valor).toBe(1_500_000);
  });
  it('outro motivo precisa de explicação', () => expect(() => marcarPerda(novoEspaco(), contexto(), { pedidoId: 'p-lucia', motivo: 'outro' })).toThrow('Conte o que aconteceu.'));
  it('venda fechada não pode ser marcada', () => expect(() => perder(novoEspaco(), 'p-sonia')).toThrow('já foi fechada'));
  it('marcar de novo não duplica', () => { const e = novoEspaco(); perder(e); const antes = e.eventos.length; perder(e); expect(e.eventos).toHaveLength(antes); });

  it('sai das ações, do valor em aberto e da agenda', () => {
    const e = novoEspaco(), antes = numerosDoFunil(e, AGORA), valor = valorDoPedido(e, pedido(e))!;
    pedido(e).medicao = HOJE; perder(e);
    const depois = numerosDoFunil(e, AGORA);
    expect(antes.valorEmAberto - depois.valorEmAberto).toBe(valor);
    expect(depois.conversao).toBe(antes.conversao);
    expect(acoesDeHoje(e, AGORA).some((p) => p.id === 'p-lucia')).toBe(false);
    expect(agenda(e, HOJE)[0]!.itens.some((i) => i.clienteId === 'lucia')).toBe(false);
  });
  it('não anda no funil, não muda a proposta e o cliente não aprova', () => {
    const e = novoEspaco(), x = e.propostas.find((o) => o.pedidoId === 'p-lucia')!;
    perder(e);
    expect(() => moverPedido(e, contexto(), { pedidoId: 'p-lucia', destino: 'chegou' })).toThrow('Reabra');
    expect(() => concluirAcao(e, contexto(), { pedidoId: 'p-lucia', texto: 'Ligar', data: HOJE })).toThrow('Reabra');
    expect(() => salvarProposta(e, contexto(), { pedidoId: 'p-lucia', dados: { ajuste: 0, mensagem: '', mostrarPorAmbiente: true, entrada: 40, parcelas: 5 } })).toThrow('Reabra');
    expect(() => aprovarProposta(e, contexto('cliente'), { pedidoId: 'p-lucia', propostaId: x.id, nome: 'Lúcia' })).toThrow('encerrada');
    expect(vistaDaProposta(e, pedido(e), x, AGORA).situacao).toBe('vencida');
  });
  it('se a pessoa escrever, a mensagem chega e o pedido espera a loja decidir', () => {
    const e = novoEspaco(); perder(e);
    receberDoCliente(e, contexto('cliente'), { clienteId: 'lucia', canal: 'whatsapp', texto: 'Mudei de ideia' });
    expect(pedido(e)).toMatchObject({ etapa: 'proposta_enviada', perda: { motivo: 'outra_loja' } });
  });
  it('uma nova conversa colada abre outro pedido', () => {
    const e = novoEspaco(); perder(e);
    const id = colarConversa(e, contexto(), { clienteId: 'lucia', canal: 'whatsapp', texto: 'Agora quero um banheiro' });
    expect(id).not.toBe('p-lucia');
    expect(pedidoAtual(e, 'lucia')!.id).toBe(id);
  });
  it('RN-82: reabrir volta para a mesma etapa, com contato para hoje', () => {
    const e = novoEspaco(); perder(e); reabrirPerdido(e, contexto(), 'p-lucia');
    expect(pedido(e)).toMatchObject({ etapa: 'proposta_enviada', proximaAcao: { texto: 'Retomar contato', data: HOJE } });
    expect(pedido(e).perda).toBeUndefined();
  });
});

describe('RN-83: por que não fechou', () => {
  it('soma por motivo, do que mais custou ao que menos custou, em 6 meses', () => {
    const e = novoEspaco(); perder(e);
    const motivos = perdasPorMotivo(e, AGORA);
    expect(motivos[0]).toMatchObject({ rotulo: 'Fechou com outra loja', quantas: 2 });
    expect(motivos.reduce((s, m) => s + m.quantas, 0)).toBe(vendasPerdidas(e).length);
    pedido(e).perda!.data = '2026-01-10';
    expect(perdasPorMotivo(e, AGORA)[0]!.quantas).toBe(1);
  });
  it('o exemplo já vem com vendas perdidas, com valor vindo das regras', () => {
    const e = novoEspaco();
    expect(vendasPerdidas(e).map((p) => p.clienteId)).toEqual(['fabio', 'simone', 'claudia']);
    expect(vendasPerdidas(e).every((p) => p.perda!.valor! > 0)).toBe(true);
    expect(filtrarClientes(e, e.clientes, 'perdidos')).toHaveLength(3);
  });
});
