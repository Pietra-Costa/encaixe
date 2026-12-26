import { describe, expect, it } from 'vitest';
import { manterArrumacao, moverModulo, recolocar } from '@/dominio/arrumar';
import { montarProjeto, problemasDoProjeto } from '@/dominio/projeto';
import { TIPOS_AMBIENTE } from '@/esquemas/espaco';

const cozinha = montarProjeto({ tipo: 'cozinha', largura: 3200, altura: 2600, itens: ['ilha'] }).modulos;
const pos = (ms: typeof cozinha, id: string) => ms.find((m) => m.id === id)!.posicao;

describe('arrastar módulos', () => {
  it('a torre vai para o outro lado e os vizinhos ocupam o lugar dela', () => {
    const novos = moverModulo(cozinha, 'm1', 2600, 3200);
    expect(pos(novos, 'm1')).toBe(2560);
    expect(pos(novos, 'm2')).toBe(0);
    expect(problemasDoProjeto(novos, 3200)).toEqual([]);
  });
  it('nunca cria sobreposição nem sai da parede, em qualquer ambiente, módulo e destino', () => {
    for (const tipo of TIPOS_AMBIENTE) for (const largura of [1500, 2800, 4300]) {
      const { modulos } = montarProjeto({ tipo, largura, altura: 2600, itens: ['ilha', 'cama', 'nicho', 'gavetas', 'mesa'] });
      for (const m of modulos) for (let x = -500; x <= largura + 500; x += 170) {
        const novos = moverModulo(modulos, m.id, x, largura);
        expect(problemasDoProjeto(novos, largura), `${tipo} ${largura} ${m.nome} em ${x}`).toEqual([]);
        expect(novos.every((n) => n.posicao >= 0)).toBe(true);
        expect(novos.map((n) => n.id)).toEqual(modulos.map((n) => n.id));
      }
    }
  });
  it('soltar no mesmo lugar não muda nada', () => { for (const m of cozinha) expect(moverModulo(cozinha, m.id, m.posicao, 3200).map((x) => x.posicao)).toEqual(cozinha.map((x) => x.posicao)); });
  it('devolve um módulo ao vão livre, ou avisa que não cabe', () => {
    const torre = cozinha[0]!, movida = moverModulo(cozinha, 'm1', 2600, 3200).filter((m) => m.id !== 'm1');
    expect(pos(recolocar(movida, torre, 3200)!, 'm1')).toBe(2560);
    expect(recolocar(cozinha, { ...torre, id: 'outra' }, 3200)).toBeNull();
  });
  it('mantém a arrumação feita à mão quando ela ainda cabe', () => {
    const novos = moverModulo(cozinha, 'm1', 2600, 3200), posicoes = new Map(novos.map((m) => [m.id, m.posicao]));
    expect(pos(manterArrumacao(cozinha.filter((m) => m.tipo !== 'ilha'), posicoes, 3200), 'm1')).toBe(2560);
  });
});
