import espaco from '@dados/espaco.json';
import loja from '@dados/loja.json';
import type { Contexto } from '@/dominio/base';
import { completarSemente, resolverDatas } from '@/dominio/semente';
import { EsquemaEspaco, type Autor } from '@/esquemas/espaco';

/** Sábado, 26/12/2026, 14h em Brasília. */
export const AGORA = new Date('2026-12-26T17:00:00Z');
export const HOJE = '2026-12-26';
export const novoEspaco = (agora = AGORA) => completarSemente(EsquemaEspaco.parse(resolverDatas({ ...espaco, loja }, agora)), agora, () => 'token-de-teste-1234567890');
let n = 0;
export function contexto(autor: Autor = 'rute', agora = AGORA): Contexto {
  return { autor, agora, novoId: () => `novo-${++n}` };
}
