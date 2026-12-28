'use server';

import { z } from 'zod';
import { avancarEntrega as avancar, concluirPosVenda as concluir } from '@/dominio/entrega';
import * as venda from '@/dominio/venda';
import { CANAIS } from '@/esquemas/espaco';
import { alterar, alterarPorLink, linkDoPedido } from '@/servidor/espaco';
import { campoTexto, lerFormulario, opcional } from '@/servidor/formulario';
import { primeiraAberturaRecente } from '@/servidor/sessao';

const Alvo = z.object({ pedidoId: campoTexto('Pedido não informado.') });
const inteiro = (nome: string, max: number) => z.coerce.number({ error: `Confira ${nome}.` }).int(`Confira ${nome}.`).min(0, `Confira ${nome}.`).max(max, `Confira ${nome}: até ${max}.`);
const marcado = z.string().optional().transform(Boolean);
const Proposta = Alvo.extend({
  ajuste: z.string().default('0').transform((t) => Number(t.replace(',', '.'))).pipe(z.number({ error: 'Confira o ajuste.' }).min(-90, 'O desconto vai até 90%.').max(100, 'O acréscimo vai até 100%.')),
  motivo: opcional, mensagem: campoTexto('Escreva uma mensagem para o cliente.', 1500),
  mostrarPorAmbiente: marcado, mostrarDetalhes: marcado, duasOpcoes: marcado, entrada: inteiro('a entrada', 100), parcelas: inteiro('as parcelas', 24),
});

export async function salvarProposta(f: FormData) {
  return alterar((e, ctx) => { const { pedidoId, ...dados } = lerFormulario(Proposta, f); return venda.salvarProposta(e, ctx, { pedidoId, dados }); });
}
export async function enviarProposta(f: FormData) {
  const pedidoId = String(f.get('pedidoId') ?? ''), token = await linkDoPedido(pedidoId);
  return alterar((e, ctx) => {
    const { canal } = lerFormulario(z.object({ canal: z.enum(CANAIS) }), f), { pedidoId: alvo, ...dados } = lerFormulario(Proposta, f);
    venda.salvarProposta(e, ctx, { pedidoId: alvo, dados });
    venda.enviarProposta(e, ctx, { pedidoId, canal, token });
  });
}
export async function decidirDesconto(f: FormData) {
  return alterar((e, ctx) => venda.decidirDesconto(e, ctx, { ...lerFormulario(Alvo, f), autorizar: f.get('decisao') === 'autorizar' }));
}
export async function excluirRascunho(f: FormData) {
  return alterar((e, ctx) => venda.excluirRascunho(e, ctx, lerFormulario(Alvo, f).pedidoId));
}
export async function avancarEntrega(f: FormData) {
  return alterar((e, ctx) => avancar(e, ctx, lerFormulario(Alvo.extend({ data: z.iso.date('Escolha a data.').optional() }), f)));
}
export async function concluirPosVenda(f: FormData) {
  return alterar((e, ctx) => concluir(e, ctx, lerFormulario(Alvo, f).pedidoId));
}

// Página do cliente: sem sessão, só o código do link.
const DoLink = z.object({ token: campoTexto('Link inválido.') });
export async function abrirProposta(token: string) {
  if (typeof token === 'string' && await primeiraAberturaRecente(token)) await alterarPorLink(token, venda.registrarAbertura);
}
export async function aprovarProposta(f: FormData) {
  return alterarPorLink(String(f.get('token')), (e, ctx, pedidoId) => {
    const { nome, propostaId, completa } = lerFormulario(DoLink.extend({ completa: marcado, propostaId: campoTexto('Proposta não informada.'), nome: campoTexto('Escreva seu nome para aprovar.', 120).regex(/\p{L}{2}/u, 'Escreva seu nome para aprovar.') }), f);
    venda.aprovarProposta(e, ctx, { pedidoId, propostaId, nome, completa });
  });
}
export async function pedirMudanca(f: FormData) {
  return alterarPorLink(String(f.get('token')), (e, ctx, pedidoId) => venda.pedirMudanca(e, ctx, { pedidoId, texto: lerFormulario(DoLink.extend({ texto: campoTexto('Conte o que você quer mudar.', 1000) }), f).texto }));
}
