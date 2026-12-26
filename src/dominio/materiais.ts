import type { Cor, Desenho, Estilo, Madeira, Tampo } from '@/esquemas/espaco';

/** Cores dos móveis, não da interface. O 3D, o 2D e a miniatura usam a mesma lista. */
export const CORES_LACA: Record<Cor, { nome: string; hex: string }> = {
  verde: { nome: 'Verde', hex: '#56705F' }, azul: { nome: 'Azul', hex: '#3F5C73' }, grafite: { nome: 'Grafite', hex: '#4A4F52' },
  terracota: { nome: 'Terracota', hex: '#A65F45' }, areia: { nome: 'Areia', hex: '#CFC3AE' }, rosa: { nome: 'Rosa', hex: '#C79A97' }, preto: { nome: 'Preto', hex: '#26292B' },
};
/** tom multiplica a textura de madeira no 3D. */
export const MADEIRA: Record<Madeira, { nome: string; hex: string; tom: [number, number, number] }> = {
  freijo: { nome: 'Freijó', hex: '#B08F69', tom: [1, 1, 1] }, carvalho: { nome: 'Carvalho claro', hex: '#CDB48F', tom: [1.35, 1.5, 1.7] },
  nogueira: { nome: 'Nogueira', hex: '#74513A', tom: [0.42, 0.33, 0.29] }, cinza: { nome: 'Madeira cinza', hex: '#978F85', tom: [0.72, 0.95, 1.4] },
};
export const TAMPO: Record<Tampo, { nome: string; hex: string }> = {
  granito: { nome: 'Granito cinza', hex: '#6B6D6D' }, quartzo: { nome: 'Quartzo branco', hex: '#F7F5F0' }, marmore: { nome: 'Mármore', hex: '#E2DFDA' }, madeira: { nome: 'Madeira maciça', hex: '#A87C50' },
};
type Material = Pick<Desenho, 'acabamento' | 'cor' | 'madeira' | 'tampo'>;
/** O estilo define a porta e o puxador, e sugere os materiais. */
export const ESTILO: Record<Estilo, { nome: string; descricao: string; frente: 'lisa' | 'moldura' | 'ripada'; puxador: 'barra' | 'cava' | 'dourado'; materiais: Partial<Material> }> = {
  moderno: { nome: 'Moderno', descricao: 'Porta lisa e puxador preto', frente: 'lisa', puxador: 'barra', materiais: { acabamento: 'laca', cor: 'verde', tampo: 'quartzo' } },
  classico: { nome: 'Clássico', descricao: 'Porta com moldura e puxador dourado', frente: 'moldura', puxador: 'dourado', materiais: { acabamento: 'laca', cor: 'areia', tampo: 'marmore' } },
  industrial: { nome: 'Industrial', descricao: 'Grafite com tampo de madeira', frente: 'lisa', puxador: 'barra', materiais: { acabamento: 'colorido', cor: 'grafite', tampo: 'madeira' } },
  minimalista: { nome: 'Minimalista', descricao: 'Branco, liso e sem puxador', frente: 'lisa', puxador: 'cava', materiais: { acabamento: 'branco', tampo: 'quartzo' } },
  rustico: { nome: 'Rústico', descricao: 'Nogueira ripada com granito', frente: 'ripada', puxador: 'barra', materiais: { acabamento: 'madeirado', madeira: 'nogueira', tampo: 'granito' } },
};
export const HEX = { branco: '#EFEEE9', madeira: '#B08F69', madeiraEscura: '#94754F', parede: '#E4E1D9', piso: '#CBC5BA', pedra: '#F7F5F0', metal: '#2A2E30', vidro: '#14181A', espelho: '#C6D2D6', reflexo: '#5E6B70', dourado: '#B08A45' } as const;

type Frente = Pick<Desenho, 'acabamento' | 'cor' | 'madeira'>;
export const usaCor = (a: Desenho['acabamento']) => a === 'laca' || a === 'colorido';
export function hexDaFrente(d: Frente): string {
  if (usaCor(d.acabamento)) return CORES_LACA[d.cor].hex;
  return d.acabamento === 'madeirado' ? MADEIRA[d.madeira].hex : d.acabamento === 'vidro' ? HEX.reflexo : HEX.branco;
}
export function nomeDoAcabamento(d: Frente): string {
  if (usaCor(d.acabamento)) return `${d.acabamento === 'laca' ? 'Laca' : 'MDF'} ${CORES_LACA[d.cor].nome.toLowerCase()}`;
  return d.acabamento === 'madeirado' ? `Madeirado ${MADEIRA[d.madeira].nome.toLowerCase()}` : d.acabamento === 'vidro' ? 'Vidro refletivo' : 'MDF branco';
}
