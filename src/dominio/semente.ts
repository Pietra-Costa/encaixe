import type { Espaco } from '@/esquemas/espaco';
import { diaDe, momentoEm, somarDias } from './datas';
import { lerConversa, pegarItens, pegarMateriais } from './leitura';
import { montarProjeto } from './projeto';
import { valorDoPedido } from './proposta';
import { tirarRetrato } from './venda';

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

/** Os projetos e preços de exemplo saem das mesmas regras que o app usa, nunca de números escritos à mão. */
export function completarSemente(e: Espaco, agora: Date, novoToken: () => string): Espaco {
  for (const p of e.pedidos) {
    for (const a of p.ambientes) {
      if (!a.largura || !a.altura || a.projeto) continue;
      const texto = `${a.naoPodeFaltar.join(', ')}. ${a.estilo ?? ''}.`;
      const l = lerConversa([{ id: 's', clienteId: p.clienteId, canal: 'balcao', autor: 'cliente', texto, data: agora.toISOString() }], agora);
      a.projeto = montarProjeto({ tipo: a.tipo, largura: a.largura.valor, altura: a.altura.valor, itens: pegarItens(l), ...pegarMateriais(l) });
    }
  }
  for (const x of e.propostas) {
    x.mensagem ||= e.loja.textoProposta;
    if (x.situacao === 'rascunho') continue;
    const p = e.pedidos.find((q) => q.id === x.pedidoId)!;
    x.retrato = tirarRetrato(e, p, x);
    p.token ??= novoToken();
  }
  for (const p of e.pedidos) if (p.perda) p.perda.valor ??= valorDoPedido(e, p);
  return e;
}
