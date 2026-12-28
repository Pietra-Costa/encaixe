import { describe, expect, it } from 'vitest';
import { lerConversa, pegar, pegarItens, type CampoLido } from '@/dominio/leitura';
import { cartaoDoFunil } from '@/dominio/cartao';
import { origemDe } from '@/dominio/origem';
import type { Mensagem } from '@/esquemas/espaco';
import { AGORA, novoEspaco } from './apoio';

const msg = (texto: string, i = 0, autor: Mensagem['autor'] = 'cliente'): Mensagem => ({ id: `m${i}`, clienteId: 'x', canal: 'whatsapp', autor, texto, data: AGORA.toISOString() });
const ler = (...t: string[]) => lerConversa(t.map((x, i) => msg(x, i)), AGORA);

describe('frases de cliente', () => {
  it.each<[string, Partial<Record<CampoLido, unknown>>]>([
    ['quero uma cozinha de 3,20 m', { ambiente: 'cozinha', largura: 3200, altura: undefined }],
    ['cosinha com 3m', { ambiente: 'cozinha', largura: 3000 }],
    ['a parede tem 3 metros e meio', { largura: 3500 }],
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

  // Frases que as pessoas escrevem e que já enganaram a leitura.
  it.each<[string, Partial<Record<CampoLido, unknown>>]>([
    ['Moro no quarto andar e quero uma cozinha azul com 3 metros e 20 de largura', { ambiente: 'cozinha', cor: 'azul', largura: 3200, altura: undefined }],
    ['moro no quarto andar', { ambiente: undefined }],
    ['3 metros e 20 de largura e 2 e 60 de altura', { largura: 3200, altura: 2600 }],
    ['consigo pagar 10x de 800 reais', { valor: 800000, largura: undefined }],
    ['dá para fazer em 12 vezes de R$ 1.250?', { valor: 1500000 }],
    ['parcelam em 10x?', { valor: undefined, largura: undefined }],
    ['a cozinha tem 9m²', { ambiente: 'cozinha', largura: undefined, altura: undefined }],
    ['apartamento de 60 m2, com 12 metros quadrados de sala', { largura: undefined }],
    ['Meu orçamento é 15.000', { valor: 1500000, largura: undefined }],
    ['posso gastar até 18000', { valor: 1800000, largura: undefined }],
    ['tenho 3200 mm de parede', { valor: undefined, largura: 3200 }],
    ['Cozinha 320x260', { largura: 3200, altura: 2600 }],
    ['3.20m x 2.60m', { largura: 3200, altura: 2600 }],
    ['parede de 3,20 por 0,60', { largura: 3200, altura: undefined }],
    ['o quarto é 3x4', { ambiente: 'quarto', largura: undefined, altura: undefined }],
    ['tem 3m20 de parede', { largura: 3200 }],
    ['três metros e vinte de largura', { largura: 3200 }],
    ['uns quinze mil', { valor: 1500000 }],
    ['tenho entre 12 e 15 mil', { valor: 1500000, largura: undefined }],
    ['vinte e cinco mil no máximo', { valor: 2500000 }],
    ['a geladeira tem 80 cm', { largura: undefined }],
    ['cozinha com 3,20 m e uma geladeira de 70 cm', { largura: 3200 }],
    ['quero cozinha integrada com a sala', { ambiente: 'cozinha' }],
    ['apartamento com sala e quarto, preciso de uma cozinha', { ambiente: 'cozinha' }],
    ['cozinha verde com puxador preto', { cor: 'verde' }],
    ['cozinha branca com bancada de granito preto', { cor: undefined, acabamento: 'branco', tampo: 'granito' }],
    ['a geladeira é preta', { cor: undefined }],
    ['falei com o Marco ontem', { prazo: undefined }],
    ['mudo em marco', { prazo: '2027-03-01' }],
    ['3m20 por 2m60', { largura: 3200, altura: 2600 }],
    ['a parede é 3m20 x 2m60', { largura: 3200, altura: 2600 }],
    ['3 metros e 20 por 2 metros e 60', { largura: 3200, altura: 2600 }],
    ['3 e 20 por 2 e 60', { largura: 3200, altura: 2600 }],
    ['dou 5 mil de entrada e 10x de 800', { valor: 1300000 }],
    ['entrada de R$ 5.000 mais 10 parcelas de R$ 800', { valor: 1300000 }],
    ['10x de 800 com entrada de 5 mil', { valor: 1300000 }],
    ['consigo dar 5 mil de entrada', { valor: undefined }],
    ['tenho 20 mil, 5 mil de entrada', { valor: 2000000 }],
    ['cozinha em L com 3,20 de um lado e 2,40 do outro', { ambiente: 'cozinha', largura: 3200 }],
    ['a tv é de 65 polegadas, parede de 3 metros e 10', { largura: 3100 }],
    ['cozinha em L, uma parede 3,20 e a outra 1,80', { largura: 3200 }],
    ['quero azul marinho nos armários de baixo e branco em cima', { cor: 'azul' }],
    ['o prédio é na rua 25 de março, 320', { prazo: undefined, largura: undefined }],
    ['3.200 mm x 2.600 mm', { largura: 3200, altura: 2600 }],
    ['parede com 3,5 metros, teto 2,7', { largura: 3500, altura: 2700 }],
    ['2,60 de altura x 3,00 de largura', { largura: 3000, altura: 2600 }],
    ['Meu telefone é (11) 98888-1234, bancada de 1,60', { valor: undefined, largura: 1600 }],
    ['queria algo entre 10.000 e 15.000 reais', { valor: 1500000 }],
    ['meu cep é 03200-000', { valor: undefined, largura: undefined }],
    ['nasci em 1985 e tenho 2 filhos', { valor: undefined, largura: undefined }],
  ])('%s', (texto, esperado) => { const l = ler(texto); for (const [c, v] of Object.entries(esperado)) expect(pegar(l, c as CampoLido), c).toBe(v); });

  it.each([
    ['quero uma cozinha e um guarda-roupa', ['cozinha', 'quarto']], ['cozinha e lavanderia', ['cozinha', 'lavanderia']], ['quero uma cozinha de 3 m', []],
    ['quero cozinha integrada com a sala', []], ['moro no quarto andar e quero uma cozinha', []], ['guarda-roupa para o quarto', []],
  ])('dúvida de ambiente: %s', (texto, ambientes) => expect(ler(texto).duvida).toEqual(ambientes));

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

describe('duas paredes: a loja escolhe', () => {
  const paredes = (...t: string[]) => lerConversa(t.map((x, i) => msg(x, i)), AGORA).paredes;
  it.each<[string, number[]]>([
    ['cozinha em L com 3,20 de um lado e 2,40 do outro', [3200, 2400]],
    ['cozinha em L, uma parede 3,20 e a outra 1,80', [3200, 1800]],
    ['uma parede tem 3 metros e a outra parede tem 2m40', [3000, 2400]],
    ['parede de 3,20 e altura 2,60', []],
    ['3m20 por 2m60', []],
  ])('%s', (texto, esperado) => expect(paredes(texto)).toEqual(esperado));
  it('uma medida nova encerra a dúvida', () => expect(paredes('uma parede 3,20 e a outra 1,80', 'melhor, a parede tem 4 metros')).toEqual([]));
});

describe('o funil usa o que foi lido', () => {
  const cartao = (textos: string[]) => {
    const e = novoEspaco(), p = e.pedidos.find((x) => x.id === 'p-ana')!;
    if (textos.length) e.mensagens = textos.map((t, i) => ({ ...msg(t, i), clienteId: 'ana' }));
    return cartaoDoFunil(e, p, AGORA);
  };
  it('mostra ambiente, medida e valor da Ana, a confirmar', () => expect(cartao([])).toMatchObject({ ambientes: 'Cozinha, 3,20 m', falta: expect.stringMatching(/^Quer gastar uns R\$\s15\.000, a confirmar$/) }));
  it('com dois ambientes, pede para escolher', () => expect(cartao(['quero uma cozinha e um guarda-roupa'])).toMatchObject({ ambientes: 'Cozinha ou Quarto', falta: 'Falta escolher o ambiente' }));
  it('sem nada lido, não inventa', () => expect(cartao(['bom dia'])).toMatchObject({ ambientes: 'Ambiente a definir', falta: 'Falta confirmar o ambiente' }));
});
