import { describe, expect, it } from 'vitest';
import { acharPedido } from '@/dominio/base';
import { enviarMensagem } from '@/dominio/conversa';
import { agenda, definirEquipe, excluirPessoa, iniciais, marcarMedicao } from '@/dominio/equipe';
import { mensagemDeRetomada } from '@/dominio/retomada';
import { vendasPorCanal, vendasPorMes } from '@/dominio/vendas';
import { AGORA, contexto, HOJE, novoEspaco } from './apoio';

describe('equipe e agenda', () => {
  it('RN-74: define quem cuida e tira quem saiu', () => {
    const e = novoEspaco();
    definirEquipe(e, contexto(), { pedidoId: 'p-ana', equipe: { venda: 'rute', montagem: 'ivo' } });
    expect(e.eventos.at(-1)?.texto).toBe('Definiu a equipe: montagem com Ivo Santana');
    excluirPessoa(e, 'ivo');
    expect(e.pedidos.some((p) => Object.values(p.equipe).includes('ivo'))).toBe(false);
    expect(() => excluirPessoa(e, 'rute')).toThrow('não podem sair');
    expect(iniciais('Ivo de Santana')).toBe('IS');
  });
  it('RN-75: junta visitas, montagens e material, e avisa choque', () => {
    const e = novoEspaco(), dia = (n: number) => agenda(e, HOJE)[n]!.itens;
    expect(dia(1).map((c) => [c.tipo, c.pessoa?.id])).toEqual([['montagem', 'ivo']]);
    expect(dia(2).filter((c) => c.tipo === 'medicao').every((c) => c.conflito)).toBe(true);
    expect(dia(2).some((c) => c.tipo === 'chegada')).toBe(true);
    expect(() => marcarMedicao(e, contexto(), { pedidoId: 'p-ana', data: '2026-12-20' })).toThrow('passado');
  });
});

describe('gráficos', () => {
  it('RN-76: seis meses em ordem, até o atual, e os dois somam o mesmo', () => {
    const e = novoEspaco(), meses = vendasPorMes(e, AGORA), canais = vendasPorCanal(e, AGORA), soma = (l: { valor: number }[]) => l.reduce((s, b) => s + b.valor, 0);
    expect(meses.map((m) => m.rotulo)).toEqual(['jul', 'ago', 'set', 'out', 'nov', 'dez']);
    expect(soma(meses)).toBe(soma(canais));
    expect(meses.at(-1)!.quantas).toBe(e.propostas.filter((p) => p.situacao === 'aprovada').length);
    expect(vendasPorMes(e, new Date('2027-01-01T01:00:00Z')).at(-1)?.rotulo).toBe('dez');
  });
});

describe('retomar contato', () => {
  it('RN-78: o texto muda com a proposta e some depois do envio', () => {
    const e = novoEspaco();
    expect(mensagemDeRetomada(e, 'lucia', AGORA)).toContain('Conseguiu ver o projeto do seu quarto');
    expect(mensagemDeRetomada(e, 'renata', AGORA)).toContain('venceu');
    expect(mensagemDeRetomada(e, 'ana', AGORA)).toBeNull();
    enviarMensagem(e, contexto(), { clienteId: 'lucia', canal: 'whatsapp', texto: 'Oi' });
    expect(acharPedido(e, 'p-lucia').proximaAcao).toEqual({ texto: 'Retomar contato', data: '2026-12-29' });
    expect(mensagemDeRetomada(e, 'lucia', AGORA)).toBeNull();
  });
});
