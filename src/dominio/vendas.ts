import type { Canal, Espaco } from '@/esquemas/espaco';
import { diaDe } from './datas';
import { totalDaProposta } from './proposta';
import { ROTULO_CANAL } from './rotulos';

export type Venda = { data: string; canal: Canal; valor: number };
/** O caderno antigo mais tudo o que foi aprovado no app. */
export function vendas(e: Espaco): Venda[] {
  const noApp = e.propostas.flatMap((x) => {
    const p = e.pedidos.find((y) => y.id === x.pedidoId);
    return p && x.situacao === 'aprovada' && x.aprovacao ? [{ data: diaDe(new Date(x.aprovacao.data)), canal: p.canal, valor: totalDaProposta(e, x) }] : [];
  });
  return [...e.vendasAnteriores, ...noApp];
}
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export type Barra = { rotulo: string; valor: number; quantas: number };

export const ultimosMeses = (agora: Date, n: number) => {
  const [ano, mes] = diaDe(agora).split('-').map(Number) as [number, number];
  return Array.from({ length: n }, (_, i) => { const m = ano * 12 + mes - 1 - (n - 1 - i); return { chave: `${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, '0')}`, rotulo: MESES[m % 12]! }; });
};
/** RN-76: mês sem venda aparece com zero. */
export function vendasPorMes(e: Espaco, agora: Date, n = 6): Barra[] {
  const todas = vendas(e);
  return ultimosMeses(agora, n).map(({ chave, rotulo }) => { const doMes = todas.filter((v) => v.data.startsWith(chave)); return { rotulo, valor: doMes.reduce((s, v) => s + v.valor, 0), quantas: doMes.length }; });
}
export function vendasPorCanal(e: Espaco, agora: Date, n = 6): Barra[] {
  const desde = ultimosMeses(agora, n)[0]!.chave, porCanal = new Map<Canal, Barra>();
  for (const v of vendas(e)) {
    if (v.data < desde) continue;
    const b = porCanal.get(v.canal) ?? { rotulo: ROTULO_CANAL[v.canal], valor: 0, quantas: 0 };
    b.valor += v.valor; b.quantas++; porCanal.set(v.canal, b);
  }
  return [...porCanal.values()].sort((a, b) => b.valor - a.valor);
}
