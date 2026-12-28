import { describe, expect, it } from 'vitest';
import { anotacoesDe, anotar } from '@/dominio/anotacao';
import { criarPedido, editarPedido } from '@/dominio/cadastro';
import { enviarMensagem } from '@/dominio/conversa';
import { somarDias } from '@/dominio/datas';
import { acoesDeHoje } from '@/dominio/funil';
import { lembrarPerdido, marcarPerda, reabrirPerdido } from '@/dominio/perda';
import { mensagemDeRetomada } from '@/dominio/retomada';
import { EsquemaEspaco } from '@/esquemas/espaco';
import { AGORA, contexto, HOJE, novoEspaco } from './apoio';

type E = ReturnType<typeof novoEspaco>;
const pedido = (e: E, id = 'p-lucia') => e.pedidos.find((p) => p.id === id)!;
const SEXTA = '2027-01-01', MAIO = '2027-05-10', EM_MAIO = new Date('2027-05-10T15:00:00Z');

describe('RN-84: anotar um contato', () => {
  it('guarda tipo, texto e quem anotou, e o espaço continua válido', () => {
    const e = novoEspaco();
    anotar(e, contexto(), { clienteId: 'lucia', tipo: 'ligacao', texto: 'O marido decide na sexta' });
    expect(anotacoesDe(e, 'lucia')[0]).toMatchObject({ tipo: 'ligacao', texto: 'O marido decide na sexta', autor: 'rute', pedidoId: 'p-lucia' });
    expect(() => EsquemaEspaco.parse(e)).not.toThrow();
  });
  it('pode marcar a próxima ação, e sem texto vira retomar contato', () => {
    const e = novoEspaco();
    anotar(e, contexto(), { clienteId: 'lucia', tipo: 'ligacao', texto: 'Falei', proxima: 'Ligar para o marido', data: SEXTA });
    expect(pedido(e).proximaAcao).toEqual({ texto: 'Ligar para o marido', data: SEXTA });
    anotar(e, contexto(), { clienteId: 'lucia', tipo: 'anotacao', texto: 'Prefere à tarde', data: SEXTA });
    expect(pedido(e).proximaAcao?.texto).toBe('Retomar contato');
  });
  it('um contato cumpre a retomada do dia; uma simples anotação, não', () => {
    const e = novoEspaco();
    pedido(e).proximaAcao = { texto: 'Retomar contato', data: HOJE };
    anotar(e, contexto(), { clienteId: 'lucia', tipo: 'anotacao', texto: 'Gosta de verde' });
    expect(pedido(e).proximaAcao?.data).toBe(HOJE);
    anotar(e, contexto(), { clienteId: 'lucia', tipo: 'ligacao', texto: 'Liguei' });
    expect(pedido(e).proximaAcao?.data).toBe(somarDias(HOJE, e.loja.diasRetorno));
  });
  it('ligar não apaga outra ação que ainda falta fazer', () => {
    const e = novoEspaco();
    pedido(e).proximaAcao = { texto: 'Responder o cliente', data: HOJE };
    anotar(e, contexto(), { clienteId: 'lucia', tipo: 'ligacao', texto: 'Não atendeu' });
    expect(pedido(e).proximaAcao).toEqual({ texto: 'Responder o cliente', data: HOJE });
  });
  it.each([
    ['sem dia', { proxima: 'Ligar' }, 'Escolha o dia'],
    ['no passado', { proxima: 'Ligar', data: '2026-12-01' }, 'passado'],
  ])('recusa próxima ação %s e não grava pela metade', (_, extra, erro) => {
    const e = novoEspaco(), antes = e.eventos.length;
    expect(() => anotar(e, contexto(), { clienteId: 'lucia', tipo: 'visita', texto: 'Fui lá', ...extra })).toThrow(erro);
    expect(e.eventos).toHaveLength(antes);
  });
  it('venda fechada aceita anotação, mas não próxima ação', () => {
    const e = novoEspaco();
    anotar(e, contexto(), { clienteId: 'sonia', tipo: 'balcao', texto: 'Passou na loja' });
    expect(anotacoesDe(e, 'sonia')).toHaveLength(1);
    expect(() => anotar(e, contexto(), { clienteId: 'sonia', tipo: 'balcao', texto: 'x', data: SEXTA })).toThrow('em andamento');
  });
});

describe('RN-85: lembrar de quem adiou', () => {
  const adiar = (e: E) => marcarPerda(e, contexto(), { pedidoId: 'p-lucia', motivo: 'adiou', lembrarEm: MAIO });
  const naLista = (e: E, quando: Date) => acoesDeHoje(e, quando).some((p) => p.id === 'p-lucia');
  it('some da lista e volta no dia, com a mensagem pronta', () => {
    const e = novoEspaco(); adiar(e);
    expect(naLista(e, AGORA)).toBe(false);
    expect(naLista(e, EM_MAIO)).toBe(true);
    expect(pedido(e).perda?.motivo).toBe('adiou');
    expect(mensagemDeRetomada(e, 'lucia', AGORA)).toBeNull();
    expect(mensagemDeRetomada(e, 'lucia', EM_MAIO)).toContain('Lúcia');
  });
  it('falar com a pessoa no dia conclui o lembrete; antes do dia, não', () => {
    const e = novoEspaco(), envio = { clienteId: 'lucia', canal: 'whatsapp', texto: 'Oi!' } as const; adiar(e);
    enviarMensagem(e, contexto(), envio);
    expect(pedido(e).proximaAcao?.data).toBe(MAIO);
    enviarMensagem(e, contexto('rute', EM_MAIO), envio);
    expect(pedido(e).proximaAcao).toBeUndefined();
  });
  it('dá para mudar, tirar e reabrir', () => {
    const e = novoEspaco(); adiar(e);
    lembrarPerdido(e, contexto(), { pedidoId: 'p-lucia', lembrarEm: SEXTA });
    expect(pedido(e).proximaAcao?.data).toBe(SEXTA);
    lembrarPerdido(e, contexto(), { pedidoId: 'p-lucia' });
    expect(pedido(e).proximaAcao).toBeUndefined();
    reabrirPerdido(e, contexto(), 'p-lucia');
    expect(pedido(e).proximaAcao?.data).toBe(HOJE);
  });
  it('recusa hoje, pedido em andamento e quem não quer contato', () => {
    const e = novoEspaco();
    expect(() => lembrarPerdido(e, contexto(), { pedidoId: 'p-lucia', lembrarEm: MAIO })).toThrow('em andamento');
    adiar(e);
    expect(() => lembrarPerdido(e, contexto(), { pedidoId: 'p-lucia', lembrarEm: HOJE })).toThrow('a partir de amanhã');
    e.clientes.find((c) => c.id === 'lucia')!.naoContatar = true;
    expect(() => lembrarPerdido(e, contexto(), { pedidoId: 'p-lucia', lembrarEm: SEXTA })).toThrow('não receber contato');
  });
});

describe('RN-86: quem indicou', () => {
  it('um nome novo entra na lista uma vez só', () => {
    const e = novoEspaco(), antes = e.parceiros.length;
    const id = criarPedido(e, contexto(), { clienteId: 'lucia', dados: { indicadoPor: 'Carlos Porto' }, ambientes: [] });
    editarPedido(e, contexto(), { id: 'p-lucia', dados: { indicadoPor: ' carlos porto ' } });
    expect(e.parceiros).toHaveLength(antes + 1);
    expect(pedido(e).parceiroId).toBe(pedido(e, id).parceiroId);
    expect(() => EsquemaEspaco.parse(e)).not.toThrow();
    editarPedido(e, contexto(), { id: 'p-lucia', dados: { indicadoPor: 'joana meireles' } });
    expect(pedido(e).parceiroId).toBe('joana');
  });
});
