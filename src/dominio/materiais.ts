import type { Cor, Desenho } from '@/esquemas/espaco';

/** Cores dos móveis, não da interface. O 3D e a miniatura usam a mesma lista. */
export const CORES_LACA: Record<Cor, { nome: string; hex: string }> = {
  verde: { nome: 'Verde', hex: '#56705F' }, azul: { nome: 'Azul', hex: '#3F5C73' }, grafite: { nome: 'Grafite', hex: '#4A4F52' },
  terracota: { nome: 'Terracota', hex: '#A65F45' }, areia: { nome: 'Areia', hex: '#CFC3AE' }, rosa: { nome: 'Rosa', hex: '#C79A97' }, preto: { nome: 'Preto', hex: '#26292B' },
};
export const HEX = { branco: '#EFEEE9', madeira: '#B08F69', madeiraEscura: '#94754F', parede: '#E4E1D9', piso: '#CBC5BA', pedra: '#F7F5F0', metal: '#2A2E30', vidro: '#14181A', espelho: '#C6D2D6' } as const;

export const hexDaFrente = (d: Pick<Desenho, 'acabamento' | 'cor'>) =>
  d.acabamento === 'laca' ? CORES_LACA[d.cor].hex : d.acabamento === 'madeirado' ? HEX.madeira : HEX.branco;
export const nomeDoAcabamento = (d: Pick<Desenho, 'acabamento' | 'cor'>) =>
  d.acabamento === 'laca' ? `Laca ${CORES_LACA[d.cor].nome.toLowerCase()}` : d.acabamento === 'madeirado' ? 'Madeirado' : 'MDF branco';
