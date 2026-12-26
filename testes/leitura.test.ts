import { describe, expect, it } from 'vitest';
import { lerConversa, pegar, pegarItens, type CampoLido } from '@/dominio/leitura';
import { origemDe } from '@/dominio/origem';
import type { Mensagem } from '@/esquemas/espaco';
import { AGORA, novoEspaco } from './apoio';

const msg = (texto: string, i = 0, autor: Mensagem['autor'] = 'cliente'): Mensagem => ({ id: `m${i}`, clienteId: 'x', canal: 'whatsapp', autor, texto, data: AGORA.toISOString() });
const ler = (...t: string[]) => lerConversa(t.map((x, i) => msg(x, i)), AGORA);

describe('frases de cliente', () => {
  it.each<[string, Partial<Record<CampoLido, unknown>>]>([
    ['quero uma cozinha de 3,20 m', { ambiente: 'cozinha', largura: 3200, altura: undefined }],
    ['cosinha com 3m', { ambiente: 'cozinha', largura: 3000 }],
    ['a parede tem 3 metros e meio', { largura: 3000 }],
    ['parede 320 cm por 260 cm', { largura: 3200, altura: 2600 }],
    ['3,20 x 2,60', { largura: 3200, altura: 2600 }],
    ['altura 2,60', { altura: 2600, largura: undefined }],
    ['A parede tem 2,60 m de altura', { altura: 2600, largura: undefined }],
    ['pé direito de 2,70m', { altura: 2700, largura: undefined }],
    ['tem 2,80 de largura e 2,55 de altura', { largura: 2800, altura: 2555 - 5 }],
    ['altura 2,60 e largura 3,10', { altura: 2600, largura: 3100 }],
    ['um guarda roupa de 60 cm de profundidade', { ambiente: 'quarto', largura: undefined }],
    ['uma TV de 65 polegadas na sala', { ambiente: 'sala', largura: undefined }],
    ['a obra termina em 2 meses', { largura: undefined, valor: undefined }],
    ['uns 15 mil', { valor: 1500000, largura: undefined }],
    ['tenho R$ 15.000 para gastar', { valor: 1500000 }],
    ['no máximo 12k', { valor: 1200000 }],
    ['ate 9500 reais', { valor: 950000 }],
    ['dia 15 eu te ligo', { valor: undefined, largura: undefined }],
    ['meu telefone é 11 90000-0001', { valor: undefined, largura: undefined, altura: undefined }],
    ['pode ser verde musgo', { cor: 'verde' }],
    ['queria tudo branquinho, mdf branco mesmo', { acabamento: 'branco' }],
    ['amadeirado claro, tipo freijó', { acabamento: 'madeirado' }],
    ['não quero preto', { cor: undefined }],
    ['armário de lavanderia', { ambiente: 'lavanderia' }],
    ['trabalho de casa e preciso de uma mesa', { ambiente: 'escritorio' }],
    ['o apartamento fica pronto em março', { prazo: '2027-03-01' }],
    ['bom dia, tudo bem?', { ambiente: undefined, largura: undefined, valor: undefined, cor: undefined }],
  ])('%s', (texto, esperado) => { const l = ler(texto); for (const [c, v] of Object.entries(esperado)) expect(pegar(l, c as CampoLido), c).toBe(v); });

  it.each([
    ['Queria muito uma ilha e gavetas grandes', ['ilha', 'gavetas']], ['não quero ilha', []], ['sem ilha, mas com gavetão', ['gavetas']], ['não pode faltar ilha', ['ilha']],
    ['não abro mão da ilha', ['ilha']], ['torre quente e nichos', ['torre', 'nicho']], ['quarto com cama com gavetas e mesa de estudo', ['cama', 'gavetas', 'mesa']],
  ])('itens: %s', (texto, itens) => expect(pegarItens(ler(texto)).sort()).toEqual([...itens].sort()));
});

describe('conversa', () => {
  it('lê a conversa da Ana inteira e diz que falta a altura', () => {
    const l = lerConversa(novoEspaco().mensagens.filter((m) => m.clienteId === 'ana'), AGORA);
    expect(Object.fromEntries((['ambiente', 'largura', 'altura', 'cor', 'valor', 'prazo'] as const).map((c) => [c, pegar(l, c)]))).toEqual({ ambiente: 'cozinha', largura: 3200, altura: undefined, cor: 'verde', valor: 1500000, prazo: '2027-03-01' });
    expect(pegarItens(l)).toEqual(['ilha', 'gavetas']);
  });
  it('RN-37: o trecho aponta para o texto original, com acento', () => {
    const texto = 'Olá! É uma cozinha de 3,20 m, tá?', l = ler(texto), s = l.sugestoes.find((x) => x.campo === 'largura')!;
    expect(texto.slice(s.inicio, s.fim)).toBe('3,20 m');
  });
  it('RN-38: o mais recente vale e o anterior vira conflito', () => {
    const l = ler('a parede tem 3,20 m', 'medi de novo: são 3,05 m');
    expect(pegar(l, 'largura')).toBe(3050);
    expect(l.conflitos).toMatchObject([{ campo: 'largura', descartado: { valor: 3200 } }]);
  });
  it('ignora o que a loja escreveu', () => expect(lerConversa([msg('Que tal uma ilha azul de 2 m?', 0, 'rute')], AGORA).sugestoes).toEqual([]));
});

describe('origem de cada campo', () => {
  const origem = (campo: CampoLido, ...t: string[]) => origemDe(ler(...t), t.map((x, i) => msg(x, i)), campo);
  it('mostra a frase e o canal, sem cortar o número', () => {
    expect(origem('largura', 'Oi! A parede tem 3,20 m. Obrigada.')).toEqual({ canal: 'whatsapp', trecho: 'A parede tem 3,20 m', incerta: false, antes: [] });
  });
  it('encurta frase longa sem partir palavra', () => {
    expect(origem('item', 'Queria muito, muito mesmo, desde sempre uma ilha bem grande no meio da cozinha nova')!.trecho).toBe('…mesmo, desde sempre uma ilha bem grande no meio da…');
  });
  it.each(['tenho uns 15 mil', 'acho que 15 mil', '15 mil, mais ou menos', 'por volta de R$ 15.000'])('"%s" é estimativa', (t) => expect(origem('valor', t)!.incerta).toBe(true));
  it.each(['tenho 15 mil', 'no máximo 15 mil', 'acho lindo, tenho 15 mil'])('"%s" não é', (t) => expect(origem('valor', t)!.incerta).toBe(false));
  it('RN-38: diz o que a pessoa tinha dito antes', () => expect(origem('largura', 'a parede tem 3,20 m', 'medi de novo: são 3,05 m')!.antes).toEqual(['3,20 m']));
  it('sem mensagem, não inventa origem', () => expect(origem('altura', 'quero uma cozinha')).toBeUndefined());
});
