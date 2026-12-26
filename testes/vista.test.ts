import { describe, expect, it } from 'vitest';
import { sugestaoDeMontagem } from '@/dominio/painel';
import { ambientesComProjeto, descontoLivre, precisaDoNivaldo, ultimaProposta } from '@/dominio/proposta';
import { vistaDaProposta } from '@/dominio/vista';
import { AGORA, novoEspaco } from './apoio';

describe('o que o cliente recebe', () => {
  it('não leva custo, margem, motivo interno nem o projeto original (RN-26)', () => {
    const e = novoEspaco(), p = e.pedidos.find((x) => ultimaProposta(e, x.id)?.situacao === 'enviada')!, x = ultimaProposta(e, p.id)!;
    x.motivo = 'segredo da loja';
    const enviado = JSON.stringify(vistaDaProposta(e, p, x, AGORA));
    expect(enviado).not.toMatch(/segredo da loja|margem|custo|precos|original|autorizacao/i);
  });
  it('esconde o valor por ambiente quando a loja pede, sem esconder o total (RN-28)', () => {
    const e = novoEspaco(), p = e.pedidos.find((x) => ultimaProposta(e, x.id)?.situacao === 'enviada')!, x = { ...ultimaProposta(e, p.id)!, mostrarPorAmbiente: false };
    const v = vistaDaProposta(e, p, x, AGORA);
    expect(v.ambientes.every((a) => a.preco === undefined)).toBe(true);
    expect(v.entrada + v.parcelas.reduce((s, n) => s + n, 0)).toBe(v.total);
  });
});

it('o desconto livre da Rute é o maior que não pede o Nivaldo (RN-22 e RN-23)', () => {
  const e = novoEspaco();
  for (const p of e.pedidos.filter((x) => ambientesComProjeto(x).length)) {
    const livre = descontoLivre(e, p);
    expect(precisaDoNivaldo(e, p, -livre)).toBe(false);
    expect(precisaDoNivaldo(e, p, -livre - 0.5)).toBe(true);
  }
});
it('o painel sugere montar o projeto da Ana primeiro', () => {
  expect(sugestaoDeMontagem(novoEspaco(), AGORA)).toMatchObject({ cliente: { id: 'ana' }, tipo: 'cozinha' });
});
