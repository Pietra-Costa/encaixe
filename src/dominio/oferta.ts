import type { AmbienteVendido, Composicao, Desenho, TipoAmbiente } from '@/esquemas/espaco';
import { listaDeMaterial, type ItemDaLista } from './lista';
import { comAjuste, comporPreco, dividirPagamento, somarComposicoes } from './preco';

/** Um ambiente com o preço de tabela ainda sem ajuste. Pesos não revelam custo nem margem. */
export type AmbienteBase = { id: string; tipo: TipoAmbiente; largura: number; altura: number; desenho: Desenho; base: number; pesos: Composicao };
export type OpcaoVista = {
  ambientes: (Omit<AmbienteVendido, 'preco' | 'composicao'> & { preco?: number; materiais?: ItemDaLista[] })[];
  total: number; composicao?: Composicao; entrada: number; parcelas: number[];
};
export type ComoMostrar = { porAmbiente: boolean; detalhes: boolean; entrada: number; parcelas: number };

export const vender = (bases: AmbienteBase[], ajuste: number): AmbienteVendido[] => bases.map(({ base, pesos, ...a }) => {
  const preco = comAjuste(base, ajuste);
  return { ...a, preco, composicao: comporPreco(preco, pesos) };
});
export const somarPrecos = (v: { preco: number }[]) => v.reduce((s, a) => s + a.preco, 0);

/** O que o cliente vê de uma opção. O que a loja escolheu esconder nem sai do servidor. */
export function mostrarOpcao(vendidos: AmbienteVendido[], { porAmbiente, detalhes, entrada, parcelas }: ComoMostrar): OpcaoVista {
  const total = somarPrecos(vendidos);
  return {
    ambientes: vendidos.map(({ preco, ...a }) => ({ ...a, composicao: undefined, preco: porAmbiente ? preco : undefined, materiais: detalhes ? listaDeMaterial([a.desenho]) : undefined })),
    total, composicao: detalhes ? somarComposicoes(vendidos.map((a) => a.composicao)) : undefined, ...dividirPagamento(total, entrada, parcelas),
  };
}
