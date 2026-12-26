import type { Desenho } from '@/esquemas/espaco';
import { temTampo } from './lista';
import { nomeDoAcabamento, TAMPO } from './materiais';

export type Troca = { texto: string; diferenca: number };
/** Um degrau: a partir deste preço, esta é a versão mais parecida com o pedido. */
export type Degrau = { preco: number; desenho: Desenho; trocas: Troca[] };

/** O degrau que cabe no valor. Sem nenhum, o mais barato, avisando que não coube. */
export function versaoPara(degraus: Degrau[], alvo: number): { degrau: Degrau; coube: boolean } | null {
  const cabem = degraus.filter((d) => d.preco <= alvo), degrau = cabem.at(-1) ?? degraus[0];
  return degrau ? { degrau, coube: cabem.length > 0 } : null;
}

/** O que a pessoa pode proteger: itens do projeto que existem de fato. */
export function itensProtegiveis(d: Desenho): { id: string; nome: string }[] {
  return [
    ...d.modulos.filter((m) => m.opcional).map((m) => ({ id: m.id, nome: m.nome })),
    ...(d.modulos.some((m) => m.interior === 'gavetas') ? [{ id: 'gavetas', nome: 'Gavetas' }] : []),
    { id: 'acabamento', nome: nomeDoAcabamento(d) },
    ...(d.tampo !== 'granito' && d.modulos.some(temTampo) ? [{ id: 'tampo', nome: TAMPO[d.tampo].nome }] : []),
    ...(d.ferragem === 'amortecida' ? [{ id: 'ferragem', nome: 'Amortecedor' }] : []),
  ];
}
