import { describe, expect, it } from 'vitest';
import { lerConversa, pegar, pegarItens } from '@/dominio/leitura';
import { comAjuste, comporPreco, dividirPagamento, pesosDoDesenho, precoCalculado, precoDoDesenho, precoMinimo } from '@/dominio/preco';
import { dividir, montarProjeto, problemasDoProjeto, situacaoDosItens } from '@/dominio/projeto';
import { degrausDaTrena, explicarTrocas, versaoPara } from '@/dominio/trena';
import { TIPOS_AMBIENTE } from '@/esquemas/espaco';
import { AGORA, novoEspaco } from './apoio';

const { loja, mensagens } = novoEspaco();

describe('preço', () => {
  it('bate com o exemplo das regras', () => {
    const custo = 20 * 18000 + 140000 + 40 * 6000, calculado = precoCalculado(custo, loja);
    expect([custo, comAjuste(calculado, 0), comAjuste(calculado, -5), precoMinimo(custo, loja)]).toEqual([740000, 1138462, 1081538, 986667]);
  });
  it('RN-29: entrada e parcelas somam o total', () => {
    for (const [total, entrada, n] of [[1138462, 40, 5], [100, 33, 7], [999999, 0, 12], [500000, 100, 0]] as const) {
      const p = dividirPagamento(total, entrada, n);
      expect(p.entrada + p.parcelas.reduce((a, b) => a + b, 0)).toBe(total);
    }
  });
  it('RN-29: entrada de 100% é à vista, sem parcelas de R$ 0,00', () => expect(dividirPagamento(500000, 100, 6)).toEqual({ entrada: 500000, parcelas: [] }));
});

describe('montar projeto', () => {
  it('divide a parede sem sobrar milímetro', () => expect(dividir(2561, 860).reduce((a, b) => a + b, 0)).toBe(2561));
  it('nenhum módulo passa da parede ou se sobrepõe, em qualquer ambiente e medida', () => {
    for (const tipo of TIPOS_AMBIENTE) for (let largura = 1200; largura <= 7000; largura += 370) for (const altura of [2200, 2600, 3100])
      expect(problemasDoProjeto(montarProjeto({ tipo, largura, altura, itens: ['ilha', 'gavetas', 'torre', 'cama', 'mesa', 'nicho'] }).modulos, largura), `${tipo} ${largura}x${altura}`).toEqual([]);
  });
});

describe('trena, com a cozinha da Ana', () => {
  const l = lerConversa(mensagens.filter((m) => m.clienteId === 'ana'), AGORA);
  const projeto = montarProjeto({ tipo: 'cozinha', largura: pegar(l, 'largura')!, altura: 2600, itens: pegarItens(l), cor: pegar(l, 'cor') });
  const ilha = projeto.modulos.find((m) => m.tipo === 'ilha')!;
  it('a conversa gera uma cozinha verde com ilha, acima do valor dela', () => {
    expect(ilha).toBeDefined();
    expect(projeto).toMatchObject({ acabamento: 'laca', cor: 'verde' });
    const preco = precoDoDesenho(projeto, loja);
    expect(preco).toBeGreaterThan(pegar(l, 'valor')!);
    expect(preco).toBeLessThan(3_000_000);
  });
  it('RN-67: as partes mostradas ao cliente somam o preço, com qualquer ajuste', () => {
    for (const ajuste of [0, -5, -7.35, 12]) { const preco = precoDoDesenho(projeto, loja, ajuste), c = comporPreco(preco, pesosDoDesenho(projeto, loja.precos)); expect(c.chapas + c.tampo + c.ferragens + c.maoDeObra).toBe(preco); expect(Math.min(...Object.values(c))).toBeGreaterThan(0); }
  });
  it('RN-41: acha uma versão que cabe nos R$ 15 mil sem tirar a ilha', () => {
    const v = versaoPara(degrausDaTrena(projeto, loja, [ilha.id]), 1_500_000)!;
    expect(v.coube).toBe(true);
    expect(v.degrau.preco).toBeGreaterThan(1_200_000);
    expect(v.degrau.desenho.modulos).toContainEqual(ilha);
    expect(v.degrau.trocas.length).toBeGreaterThan(0);
  });
  it('sempre dá o mesmo resultado, e o último degrau é o original', () => {
    const a = degrausDaTrena(projeto, loja, []), b = degrausDaTrena(projeto, loja, []);
    expect(a).toEqual(b);
    expect(a.at(-1)).toMatchObject({ preco: precoDoDesenho(projeto, loja), trocas: [] });
    expect(a.map((d) => d.preco)).toEqual([...a.map((d) => d.preco)].sort((x, y) => x - y));
  });
  it('sem saída, mostra o menor valor possível', () => expect(versaoPara(degrausDaTrena(projeto, loja, [ilha.id]), 100)).toMatchObject({ coube: false }));
  it('as diferenças das trocas somam a mudança de preço', () => {
    const { desenho, preco } = degrausDaTrena(projeto, loja, [])[0]!;
    expect(explicarTrocas(projeto, desenho, loja).reduce((s, t) => s + t.diferenca, 0)).toBe(preco - precoDoDesenho(projeto, loja));
  });
});

describe('itens da montagem', () => {
  it('só oferece o que muda o desenho e diz o que já vem ou não cabe', () => {
    expect(situacaoDosItens({ tipo: 'cozinha', largura: 3200, altura: 2600, itens: ['ilha'] }, ['ilha', 'gavetas', 'torre'])).toEqual({ mudam: ['ilha'], inclusos: ['gavetas', 'torre'], naoCabem: [] });
    expect(situacaoDosItens({ tipo: 'cozinha', largura: 2400, altura: 2600 }, ['torre']).mudam).toEqual(['torre']);
    expect(situacaoDosItens({ tipo: 'quarto', largura: 1500, altura: 2600, itens: ['comoda'] }, ['comoda']).naoCabem).toEqual(['comoda']);
  });
});
