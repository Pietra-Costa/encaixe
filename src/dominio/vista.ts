import type { AmbienteVendido, Espaco, EtapaEntrega, Loja, Pedido, Proposta } from '@/esquemas/espaco';
import { dividirPagamento } from './preco';
import { tirarRetrato } from './venda';

/** Tudo o que a página do cliente recebe. Custo, margem e motivo interno não têm lugar aqui (RN-26). */
export type VistaProposta = {
  id: string; versao: number; loja: Pick<Loja, 'nome' | 'corPrincipal' | 'corApoio' | 'contato'>; cliente: string; mensagem: string;
  ambientes: (Omit<AmbienteVendido, 'preco'> & { preco?: number })[];
  total: number; entrada: number; parcelas: number[]; venceEm?: string;
  situacao: 'previa' | 'aberta' | 'vencida' | 'aprovada'; mudanca?: string; aprovacao?: { nome: string; data: string };
  entrega?: { etapa: EtapaEntrega; dataEntrega?: string; dataMontagem?: string };
};

export function vistaDaProposta(e: Espaco, p: Pedido, x: Proposta, agora: Date): VistaProposta {
  const { loja, cliente, ambientes, total } = x.retrato ?? tirarRetrato(e, p, x.ajuste);
  return {
    id: x.id, versao: x.versao, loja: { nome: loja.nome, corPrincipal: loja.corPrincipal, corApoio: loja.corApoio, contato: loja.contato }, cliente, mensagem: x.mensagem,
    ambientes: ambientes.map((a) => ({ id: a.id, tipo: a.tipo, largura: a.largura, altura: a.altura, desenho: a.desenho, preco: x.mostrarPorAmbiente ? a.preco : undefined })),
    total, ...dividirPagamento(total, x.entrada, x.parcelas), venceEm: x.venceEm,
    situacao: x.situacao === 'aprovada' ? 'aprovada' : x.situacao === 'rascunho' ? 'previa' : x.venceEm && Date.parse(x.venceEm) < agora.getTime() ? 'vencida' : 'aberta',
    mudanca: x.mudanca?.texto, aprovacao: x.aprovacao, entrega: p.entrega,
  };
}
