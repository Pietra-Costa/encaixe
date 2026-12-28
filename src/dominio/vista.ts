import type { Espaco, EtapaEntrega, Loja, Pedido, Proposta } from '@/esquemas/espaco';
import { compararOpcoes, mostrarOpcao, type Diferenca, type OpcaoVista } from './oferta';
import { tirarRetrato } from './venda';

/** Tudo o que a página do cliente recebe. Custo, margem e motivo interno não têm lugar aqui (RN-26). */
export type VistaProposta = OpcaoVista & {
  id: string; versao: number; loja: Pick<Loja, 'nome' | 'corPrincipal' | 'corApoio' | 'contato'>; cliente: string; mensagem: string; venceEm?: string;
  /** A versão completa, quando a loja oferece as duas (RN-68). */
  completa?: OpcaoVista;
  /** O que a essencial muda e o que mantém em relação à completa, por ambiente. */
  diferencas?: Diferenca[];
  situacao: 'previa' | 'aberta' | 'vencida' | 'aprovada'; mudanca?: string; aprovacao?: { nome: string; data: string; completa?: boolean };
  entrega?: { etapa: EtapaEntrega; dataEntrega?: string; dataMontagem?: string };
};

export function vistaDaProposta(e: Espaco, p: Pedido, x: Proposta, agora: Date): VistaProposta {
  const { loja, cliente, ambientes, completa } = x.retrato ?? tirarRetrato(e, p, x);
  const como = { porAmbiente: x.mostrarPorAmbiente, detalhes: x.mostrarDetalhes, entrada: x.entrada, parcelas: x.parcelas };
  return {
    id: x.id, versao: x.versao, loja: { nome: loja.nome, corPrincipal: loja.corPrincipal, corApoio: loja.corApoio, contato: loja.contato }, cliente, mensagem: x.mensagem, venceEm: x.venceEm,
    ...mostrarOpcao(ambientes, como), completa: completa && mostrarOpcao(completa.ambientes, como), diferencas: completa && compararOpcoes(completa.ambientes, ambientes),
    situacao: x.situacao === 'aprovada' ? 'aprovada' : x.situacao === 'rascunho' ? 'previa' : p.perda || (x.venceEm && Date.parse(x.venceEm) < agora.getTime()) ? 'vencida' : 'aberta',
    mudanca: x.mudanca?.texto, aprovacao: x.aprovacao, entrega: p.entrega,
  };
}
