import { describe, expect, it } from 'vitest';
import { confirmarMontagem } from '@/dominio/montagem';
import { naoDesenho } from '@/dominio/naoDesenho';
import type { Mensagem } from '@/esquemas/espaco';
import { AGORA, contexto, novoEspaco } from './apoio';

const msg = (texto: string, autor: Mensagem['autor'] = 'cliente', i = 0): Mensagem => ({ id: `n${i}`, clienteId: 'ana', canal: 'whatsapp', autor, texto, data: AGORA.toISOString() });

describe('o que o 3D ainda não desenha', () => {
  it.each<[string, string[]]>([
    ['Quero um escritório com mesa em L e tampo de vidro', ['mesa em L', 'tampo de vidro']],
    ['cozinha planejada em l', ['cozinha planejada em L']],
    ['cozinha em formato de U', ['cozinha em formato de U']],
    ['um guarda-roupa de canto com portas de correr', ['guarda-roupa de canto', 'portas de correr']],
    ['quarto com beliche e uma sapateira', ['beliche', 'sapateira']],
    ['bancada de inox', ['bancada de inox']],
    ['cozinha vermelha', ['vermelha']],
    ['quero planejar a varanda gourmet', ['varanda gourmet']],
    ['Mesa em L. Isso, mesa em L mesmo', ['Mesa em L']],
    ['não quero mesa em L', []],
    ['moro num apartamento com varanda, quero uma cozinha', []],
    ['a geladeira é vermelha', []],
    ['cozinha de 3,20 m com ilha, gavetas e tampo de granito', []],
    ['guarda-roupa com portas de vidro', []],
    ['escritório com tampo de madeira', []],
  ])('%s', (texto, esperado) => expect(naoDesenho([msg(texto)])).toEqual(esperado));

  it('ignora o que a loja escreveu', () => expect(naoDesenho([msg('Fazemos mesa em L', 'rute')])).toEqual([]));
  it('não acusa nada nas conversas de exemplo da Ana', () => expect(naoDesenho(novoEspaco().mensagens.filter((m) => m.clienteId === 'ana'))).toEqual([]));

  it('fica anotado no histórico uma vez só', () => {
    const e = novoEspaco(), m = { pedidoId: 'p-ana', tipo: 'escritorio' as const, largura: 2500, altura: 2600, itens: [] };
    e.mensagens.push(msg('Quero mesa em L e tampo de vidro'));
    const ambienteId = confirmarMontagem(e, contexto(), m);
    confirmarMontagem(e, contexto(), { ...m, ambienteId });
    expect(e.eventos.filter((x) => x.texto === 'Conferir com o cliente, fora do 3D e do preço: mesa em L e tampo de vidro')).toHaveLength(1);
  });
});
