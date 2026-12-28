import type { Composicao, Desenho, Loja, Modulo, TabelaDePrecos } from '@/esquemas/espaco';
import { consumoDoDesenho, consumoDoModulo, type Consumo } from './lista';

type Materiais = Pick<Desenho, 'acabamento' | 'ferragem' | 'tampo' | 'estilo'>;
const partes = (c: Consumo, d: Materiais, t: TabelaDePrecos): Composicao => ({
  chapas: c.corpo * t.chapa.branco + c.frente * t.chapa[d.acabamento], tampo: c.tampo * t.tampo[d.tampo],
  ferragens: c.dobradicas * t.dobradica[d.ferragem] + c.corredicas * t.corredica[d.ferragem] + c.puxadores * t.puxador, maoDeObra: c.horas * t.hora,
});
const somar = (p: Composicao) => p.chapas + p.tampo + p.ferragens + p.maoDeObra;

/** Custo em centavos, sem arredondar (RN-25). */
export const custoDoModulo = (m: Modulo, d: Materiais, t: TabelaDePrecos) => somar(partes(consumoDoModulo(m, d), d, t));
export const partesDoCusto = (d: Desenho, t: TabelaDePrecos) => partes(consumoDoDesenho(d), d, t);
export const custoDoDesenho = (d: Desenho, t: TabelaDePrecos) => somar(partesDoCusto(d, t));

/** Quanto cada parte pesa no preço, de 0 a 1. Pode ir para o navegador: não revela custo nem margem. */
export function pesosDoDesenho(d: Desenho, t: TabelaDePrecos): Composicao {
  const p = partesDoCusto(d, t), total = somar(p) || 1;
  return { chapas: p.chapas / total, tampo: p.tampo / total, ferragens: p.ferragens / total, maoDeObra: p.maoDeObra / total };
}
/** Divide o preço de venda nas partes. A mão de obra absorve o centavo que sobrar. */
export function comporPreco(preco: number, pesos: Composicao): Composicao {
  const chapas = Math.round(preco * pesos.chapas), tampo = Math.round(preco * pesos.tampo), ferragens = Math.round(preco * pesos.ferragens);
  return { chapas, tampo, ferragens, maoDeObra: preco - chapas - tampo - ferragens };
}
export const somarComposicoes = (lista: Composicao[]): Composicao => lista.reduce((s, c) => ({ chapas: s.chapas + c.chapas, tampo: s.tampo + c.tampo, ferragens: s.ferragens + c.ferragens, maoDeObra: s.maoDeObra + c.maoDeObra }), { chapas: 0, tampo: 0, ferragens: 0, maoDeObra: 0 });
export const ROTULO_COMPOSICAO: Record<keyof Composicao, string> = { chapas: 'Chapas e acabamento', tampo: 'Tampo', ferragens: 'Ferragens e puxadores', maoDeObra: 'Mão de obra e montagem' };

/** Preço com a margem padrão, ainda sem arredondar. */
export const precoCalculado = (custo: number, loja: Pick<Loja, 'margemPadrao'>) => custo / (1 - loja.margemPadrao / 100);
export const comAjuste = (calculado: number, ajuste: number) => Math.round(calculado * (1 + ajuste / 100));
export const precoMinimo = (custo: number, loja: Pick<Loja, 'margemMinima'>) => Math.round(custo / (1 - loja.margemMinima / 100));
export const precoDoDesenho = (d: Desenho, loja: Loja, ajuste = 0) => comAjuste(precoCalculado(custoDoDesenho(d, loja.precos), loja), ajuste);

/** RN-29: a última parcela absorve a diferença de centavos. Entrada de 100% é à vista, sem parcelas. */
export function dividirPagamento(total: number, entradaPercentual: number, parcelas: number): { entrada: number; parcelas: number[] } {
  if (parcelas === 0 || entradaPercentual === 100) return { entrada: total, parcelas: [] };
  const entrada = Math.round((total * entradaPercentual) / 100), resto = total - entrada, base = Math.floor(resto / parcelas);
  return { entrada, parcelas: Array.from({ length: parcelas }, (_, i) => (i === parcelas - 1 ? resto - base * (parcelas - 1) : base)) };
}
