import { describe, expect, it } from 'vitest';
import { acharPedido, ErroDeRegra } from '@/dominio/base';
import { conversaDe, enviarMensagem, esperandoDesde, filaDeAtendimento, receberDoCliente } from '@/dominio/conversa';
import { acoesDeHoje, concluirAcao, moverPedido, oQueFalta } from '@/dominio/funil';
import { numerosDoFunil } from '@/dominio/numeros';
import { situacaoProposta } from '@/dominio/proposta';
import { aprovarProposta } from '@/dominio/venda';
import type { Etapa } from '@/esquemas/espaco';
import { AGORA, contexto, HOJE, novoEspaco } from './apoio';

const falta = (id: string, destino: Etapa) => { const e = novoEspaco(); return oQueFalta(e, acharPedido(e, id), destino); };

describe('funil', () => {
  it('os dados de exemplo respeitam as regras das etapas', () => {
    const e = novoEspaco();
    for (const p of e.pedidos) expect(oQueFalta(e, { ...p, etapa: 'chegou' }, p.etapa), p.id).toEqual([]);
    for (const p of e.pedidos) expect(Boolean(p.proximaAcao), p.id).toBe(p.etapa !== 'fechado' && (!p.perda || p.perda.motivo === 'adiou'));
  });
  it('RN-11: diz o que falta e não move', () => {
    expect(falta('p-paulo', 'entendendo')).toEqual(['Falta confirmar o ambiente']);
    expect(falta('p-vitor', 'projetando')).toEqual(['Falta a altura: escritório']);
    const e = novoEspaco();
    expect(() => moverPedido(e, contexto(), { pedidoId: 'p-helena', destino: 'proposta_enviada' })).toThrow(ErroDeRegra);
    expect(acharPedido(e, 'p-helena').etapa).toBe('projetando');
  });
  it('RN-14: volta livre, mas reabrir exige Nivaldo e motivo', () => {
    const e = novoEspaco(), reabrir = { pedidoId: 'p-lucia', destino: 'proposta_enviada' as const };
    aprovarProposta(e, contexto('cliente'), { pedidoId: 'p-lucia', propostaId: 'o-lucia-1', nome: 'Lúcia' });
    expect(() => moverPedido(e, contexto('nivaldo'), { pedidoId: 'p-sonia', destino: 'em_conversa', motivo: 'x' })).toThrow('produção já começou');
    moverPedido(e, contexto(), { pedidoId: 'p-helena', destino: 'entendendo' });
    expect(acharPedido(e, 'p-helena').etapa).toBe('entendendo');
    expect(() => moverPedido(e, contexto('rute'), { ...reabrir, motivo: 'x' })).toThrow('Nivaldo');
    expect(() => moverPedido(e, contexto('nivaldo'), reabrir)).toThrow('por que');
    moverPedido(e, contexto('nivaldo'), { ...reabrir, motivo: 'Mudou a parede' });
    expect(acharPedido(e, 'p-lucia').proximaAcao).toBeDefined();
    expect(e.eventos.at(-1)?.texto).toContain('Mudou a parede');
  });
  it('RN-15: concluir pede a próxima, nunca no passado', () => {
    const e = novoEspaco();
    expect(() => concluirAcao(e, contexto(), { pedidoId: 'p-lucia', texto: 'Ligar', data: '2026-12-25' })).toThrow('passado');
    concluirAcao(e, contexto(), { pedidoId: 'p-lucia', texto: 'Ligar', data: '2026-12-28' });
    expect(acharPedido(e, 'p-lucia').proximaAcao).toEqual({ texto: 'Ligar', data: '2026-12-28' });
  });
  it('RN-19: atrasadas vêm primeiro', () => {
    const lista = acoesDeHoje(novoEspaco(), AGORA);
    expect(lista.slice(0, 2).map((p) => p.id)).toEqual(['p-renata', 'p-lucia']);
    expect(lista.every((p) => p.proximaAcao!.data <= HOJE)).toBe(true);
  });
  it('RN-52 a RN-54: três números', () => {
    const e = novoEspaco();
    expect(numerosDoFunil(e, AGORA)).toEqual({ atrasadas: 2, valorEmAberto: e.propostas.filter((x) => ['p-lucia', 'p-beatriz', 'p-renata'].includes(x.pedidoId)).reduce((s, x) => s + x.retrato!.total, 0), conversao: 33 });
    e.propostas = [];
    expect(numerosDoFunil(e, AGORA).conversao).toBeNull();
  });
});

describe('conversa', () => {
  it('RN-36: junta os canais em ordem', () => {
    expect(conversaDe(novoEspaco(), 'ana').map((m) => m.canal)).toEqual(['instagram', 'instagram', 'whatsapp', 'email']);
  });
  it('RN-64: quem espera há mais tempo abre a fila', () => {
    const fila = filaDeAtendimento(novoEspaco()), espera = fila.filter((f) => f.esperaDesde).map((f) => f.clienteId);
    expect(espera).toEqual(['ana', 'marcos', 'beatriz', 'diego']);
    expect(fila.slice(0, 4).map((f) => f.clienteId)).toEqual(espera);
  });
  it('responder tira da espera e agenda a retomada', () => {
    const e = novoEspaco();
    enviarMensagem(e, contexto(), { clienteId: 'ana', canal: 'whatsapp', texto: 'Oi!' });
    expect(esperandoDesde(e, 'ana')).toBeUndefined();
    expect(acharPedido(e, 'p-ana').proximaAcao).toEqual({ texto: 'Retomar contato', data: '2026-12-29' });
  });
  it('RN-63: resposta do cliente move o pedido e a proposta', () => {
    const e = novoEspaco(), pedido = acharPedido(e, 'p-lucia');
    expect(situacaoProposta(e, pedido, AGORA)).toBe('aberta');
    receberDoCliente(e, contexto(), { clienteId: 'lucia', canal: 'whatsapp', texto: 'Gostei' });
    expect(situacaoProposta(e, pedido, AGORA)).toBe('respondida');
    expect(pedido).toMatchObject({ etapa: 'em_conversa', proximaAcao: { texto: 'Responder o cliente', data: HOJE } });
  });
  it('não envia para quem pediu para não ser contatado', () => {
    const e = novoEspaco(); e.clientes[0]!.naoContatar = true;
    expect(() => enviarMensagem(e, contexto(), { clienteId: 'ana', canal: 'whatsapp', texto: 'Oi' })).toThrow('não receber contato');
  });
  it('RN-62: os exemplos cobrem todas as situações', () => {
    const e = novoEspaco();
    expect(new Set(e.pedidos.map((p) => situacaoProposta(e, p, AGORA)))).toEqual(new Set(['nao_feita', 'rascunho', 'aberta', 'respondida', 'aprovada', 'vencida']));
  });
});
