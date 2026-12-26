import type { Desenho, Loja, Modulo, TabelaDePrecos } from '@/esquemas/espaco';

const HORAS: Record<Modulo['tipo'], number> = { balcao: 4, aereo: 3, torre: 6, ilha: 9, guarda_roupa: 8, comoda: 5, cama: 8, painel_tv: 5, rack: 4, nicho: 3, mesa: 4 };

/** Custo de um módulo em centavos, sem arredondar (RN-25). */
export function custoDoModulo(m: Modulo, d: Pick<Desenho, 'acabamento' | 'ferragem'>, t: TabelaDePrecos): number {
  const L = m.largura / 1000, A = m.altura / 1000, P = m.profundidade / 1000;
  if (m.equipamento === 'lavadora') return 0;
  const chapas = m.tipo === 'painel_tv' ? 0 : m.tipo === 'mesa' ? L * P + 2 * A * P : 2 * A * P + 2 * L * P + L * A;
  const frente = m.tipo === 'painel_tv' || m.tipo === 'mesa' || m.interior !== 'aberto' ? L * (m.tipo === 'mesa' ? P : A) : 0;
  const ferragens = m.interior === 'portas' ? Math.ceil(L / 0.5) * t.porta[d.ferragem] : m.interior === 'gavetas' ? 4 * t.gaveta[d.ferragem] : 0;
  return chapas * t.chapa.branco + frente * t.chapa[d.acabamento] + ferragens + HORAS[m.tipo] * t.hora;
}
export const custoDoDesenho = (d: Desenho, t: TabelaDePrecos) => d.modulos.reduce((s, m) => s + custoDoModulo(m, d, t), 0);

/** Preço com a margem padrão, ainda sem arredondar. */
export const precoCalculado = (custo: number, loja: Pick<Loja, 'margemPadrao'>) => custo / (1 - loja.margemPadrao / 100);
export const comAjuste = (calculado: number, ajuste: number) => Math.round(calculado * (1 + ajuste / 100));
export const precoMinimo = (custo: number, loja: Pick<Loja, 'margemMinima'>) => Math.round(custo / (1 - loja.margemMinima / 100));
export const precoDoDesenho = (d: Desenho, loja: Loja, ajuste = 0) => comAjuste(precoCalculado(custoDoDesenho(d, loja.precos), loja), ajuste);

/** RN-29: a última parcela absorve a diferença de centavos. */
export function dividirPagamento(total: number, entradaPercentual: number, parcelas: number): { entrada: number; parcelas: number[] } {
  if (parcelas === 0) return { entrada: total, parcelas: [] };
  const entrada = Math.round((total * entradaPercentual) / 100), resto = total - entrada, base = Math.floor(resto / parcelas);
  return { entrada, parcelas: Array.from({ length: parcelas }, (_, i) => (i === parcelas - 1 ? resto - base * (parcelas - 1) : base)) };
}
