'use server';

import { z } from 'zod';
import * as cadastro from '@/dominio/cadastro';
import { erroDoTelefone } from '@/dominio/contato';
import { CANAIS, IMOVEIS, SITUACOES_IMOVEL, TIPOS_AMBIENTE } from '@/esquemas/espaco';
import { alterar } from '@/servidor/espaco';
import { campoMedida, campoMoeda, campoTexto, lerFormulario, opcional } from '@/servidor/formulario';

const Cliente = z.object({
  nome: campoTexto('Falta o nome do cliente.'),
  canal: z.enum(CANAIS, { error: 'Escolha por onde o cliente chegou.' }),
  whatsapp: opcional.refine((t) => !t || !erroDoTelefone(t), 'Confira o DDD e o número do WhatsApp.'),
  email: opcional.refine((t) => !t || z.email().safeParse(t).success, 'Este e-mail parece incompleto.'),
  cidade: opcional, bairro: opcional, preferenciaContato: opcional,
  naoContatar: z.string().optional().transform(Boolean),
});
const Pedido = z.object({
  imovel: z.enum(IMOVEIS).optional(), situacao: z.enum(SITUACOES_IMOVEL).optional(),
  prazo: z.iso.date('Escolha uma data válida.').optional(), valorPretendido: campoMoeda, quemDecide: opcional, parceiroId: opcional,
  indicadoPor: z.string().max(120, 'Use até 120 caracteres.').optional(),
});
const Ambientes = z.object({ 'ambientes[]': z.array(z.enum(TIPOS_AMBIENTE)).default([]) });
const Extra = z.object({ mesmoAssim: z.string().optional().transform(Boolean) });
const Id = z.object({ id: campoTexto('Item não informado.') });
const DoPedido = z.object({ pedidoId: campoTexto('Pedido não informado.') });

export async function criarCliente(f: FormData) {
  return alterar((e, ctx) => cadastro.criarCliente(e, ctx, {
    cliente: lerFormulario(Cliente, f), pedido: lerFormulario(Pedido, f),
    ambientes: lerFormulario(Ambientes, f)['ambientes[]'], ...lerFormulario(Extra, f),
  }));
}
export async function editarCliente(f: FormData) {
  return alterar((e, ctx) => cadastro.editarCliente(e, ctx, { ...lerFormulario(Id, f), dados: lerFormulario(Cliente, f), ...lerFormulario(Extra, f) }));
}
export async function excluirCliente(f: FormData) {
  return alterar((e, ctx) => cadastro.excluirCliente(e, ctx, lerFormulario(Id, f).id));
}
export async function criarPedido(f: FormData) {
  const Alvo = z.object({ clienteId: campoTexto('Cliente não informado.') });
  return alterar((e, ctx) => cadastro.criarPedido(e, ctx, { ...lerFormulario(Alvo, f), dados: lerFormulario(Pedido, f), ambientes: lerFormulario(Ambientes, f)['ambientes[]'] }));
}
export async function editarPedido(f: FormData) {
  return alterar((e, ctx) => cadastro.editarPedido(e, ctx, { ...lerFormulario(Id, f), dados: lerFormulario(Pedido, f) }));
}
export async function excluirPedido(f: FormData) {
  return alterar((e, ctx) => cadastro.excluirPedido(e, ctx, lerFormulario(Id, f).id));
}

const marcado = z.string().optional().transform(Boolean);
const Ambiente = z.object({
  id: opcional, tipo: z.enum(TIPOS_AMBIENTE, { error: 'Escolha o ambiente.' }),
  largura: campoMedida('largura'), altura: campoMedida('altura'), profundidade: campoMedida('profundidade'),
  larguraConferida: marcado, alturaConferida: marcado, profundidadeConferida: marcado,
  estilo: opcional, naoPodeFaltar: opcional, observacoes: opcional,
});
export async function salvarAmbiente(f: FormData) {
  return alterar((e, ctx) => {
    const { id, tipo, estilo, observacoes, naoPodeFaltar, ...m } = lerFormulario(Ambiente, f);
    const medida = (valor: number | undefined, conferida: boolean) => (valor === undefined ? undefined : { valor, conferida });
    return cadastro.salvarAmbiente(e, ctx, {
      ...lerFormulario(DoPedido, f), id,
      dados: {
        tipo, estilo, observacoes, naoPodeFaltar: naoPodeFaltar?.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12) ?? [],
        largura: medida(m.largura, m.larguraConferida), altura: medida(m.altura, m.alturaConferida), profundidade: medida(m.profundidade, m.profundidadeConferida),
      },
    });
  });
}
export async function excluirAmbiente(f: FormData) {
  return alterar((e, ctx) => cadastro.excluirAmbiente(e, ctx, { ...lerFormulario(DoPedido, f), ...lerFormulario(Id, f) }));
}
