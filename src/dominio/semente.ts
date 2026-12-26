import { diaDe, momentoEm, somarDias } from './datas';

type Relativa = { dias?: number; hora?: string; minutos?: number };
const ehRelativa = (v: object): v is Relativa => {
  const chaves = Object.keys(v);
  return chaves.length > 0 && chaves.every((k) => k === 'dias' || k === 'hora' || k === 'minutos');
};

/** Troca datas relativas do JSON por reais, para a demonstração nunca envelhecer. */
export function resolverDatas(valor: unknown, agora: Date): unknown {
  if (Array.isArray(valor)) return valor.map((v) => resolverDatas(v, agora));
  if (valor === null || typeof valor !== 'object') return valor;
  if (ehRelativa(valor)) {
    if (valor.minutos !== undefined) return new Date(agora.getTime() + valor.minutos * 60_000).toISOString();
    const dia = somarDias(diaDe(agora), valor.dias ?? 0);
    return valor.hora ? momentoEm(dia, valor.hora) : dia;
  }
  return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, resolverDatas(v, agora)]));
}
