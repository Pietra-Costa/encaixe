import { ErroDeRegra } from './base';

/** RN-88: a mesma faixa vale no projeto, na pasta do cliente e no servidor. Em milímetros. */
export const FAIXA = { largura: { min: 500, max: 12_000, texto: 'entre 0,50 e 12 m' }, altura: { min: 1800, max: 4500, texto: 'entre 1,80 e 4,50 m' } } as const;
export type Parede = keyof typeof FAIXA;

export const foraDaFaixa = (qual: Parede, mm: number) => mm < FAIXA[qual].min || mm > FAIXA[qual].max;
export function conferirFaixa(qual: Parede, mm: number | undefined) {
  if (mm !== undefined && foraDaFaixa(qual, mm)) throw new ErroDeRegra(`Confira a ${qual}: use ${FAIXA[qual].texto}.`);
}
