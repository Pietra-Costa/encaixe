const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const exatos = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percentual = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const metros = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const formatarMoeda = (centavos: number) => reais.format(centavos / 100);
/** Com centavos: para pagamento, onde a soma precisa bater à vista. */
export const formatarValorExato = (centavos: number) => exatos.format(centavos / 100);
export const formatarPercentual = (n: number) => `${percentual.format(n)}%`;
export const formatarMedida = (mm: number) => `${metros.format(mm / 1000)} m`;

function numero(texto: string): number {
  // "15.000,50" e "3,20" usam vírgula decimal; "15.000" é milhar; "3.20" é decimal.
  const limpo = texto.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(texto) ? texto.replaceAll('.', '').replace(',', '.') : texto;
  return Number(limpo);
}

/** Aceita "3,20", "3.2 m", "320 cm" e "3200 mm". Devolve milímetros, ou null se não der para entender. */
export function lerMedida(texto: string): number | null {
  const m = /^(\d+(?:[.,]\d+)?)\s*(mm|cm|m|metros?)?$/i.exec(texto.trim());
  if (!m?.[1]) return null;
  // "3.200 mm" usa ponto de milhar.
  const n = Number(m[2]?.toLowerCase() === 'mm' && /^\d{1,2}\.\d{3}$/.test(m[1]) ? m[1].replace('.', '') : m[1].replace(',', '.'));
  const unidade = m[2]?.toLowerCase() ?? (n < 20 ? 'm' : n < 1000 ? 'cm' : 'mm');
  const mm = Math.round(n * (unidade === 'mm' ? 1 : unidade === 'cm' ? 10 : 1000));
  return mm >= 100 && mm <= 20_000 ? mm : null;
}

/** Aceita "15000", "R$ 15.000,00", "15 mil" e "15k". Devolve centavos. */
export function lerMoeda(texto: string): number | null {
  const m = /^(?:r\$)?\s*(\d[\d.,]*)\s*(mil|k)?$/i.exec(texto.trim());
  if (!m?.[1]) return null;
  const n = numero(m[1]) * (m[2] ? 1000 : 1);
  return Number.isFinite(n) && n <= 10_000_000 ? Math.round(n * 100) : null;
}
