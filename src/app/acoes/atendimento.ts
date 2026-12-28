'use server';

import { z } from 'zod';
import { enviarMensagem as enviar, receberDoCliente } from '@/dominio/conversa';
import { colarConversa as colar } from '@/dominio/colar';
import { erroDoTelefone } from '@/dominio/contato';
import { concluirAcao as concluir, moverPedido as mover } from '@/dominio/funil';
import * as perda from '@/dominio/perda';
import { CANAIS, ETAPAS, MOTIVOS_PERDA } from '@/esquemas/espaco';
import { alterar } from '@/servidor/espaco';
import { campoTexto, lerFormulario, opcional } from '@/servidor/formulario';

const Mensagem = z.object({
  clienteId: campoTexto('Cliente não informado.'), canal: z.enum(CANAIS, { error: 'Escolha o canal.' }),
  texto: campoTexto('Escreva a mensagem antes de enviar.', 4000),
});
export async function enviarMensagem(f: FormData) {
  return alterar((e, ctx) => enviar(e, ctx, lerFormulario(Mensagem, f)));
}
export async function responderComoCliente(f: FormData) {
  return alterar((e, ctx) => receberDoCliente(e, ctx, lerFormulario(Mensagem, f)));
}

const Colagem = z.object({
  texto: campoTexto('Cole a conversa primeiro.', 60_000), canal: z.enum(CANAIS, { error: 'Escolha de onde veio.' }), autorCliente: opcional, clienteId: opcional, nome: opcional,
  whatsapp: opcional.refine((t) => !t || !erroDoTelefone(t), 'Confira o DDD e o número do WhatsApp.'),
});
export async function colarConversa(f: FormData) {
  return alterar((e, ctx) => colar(e, ctx, lerFormulario(Colagem, f)));
}

const Mover = z.object({ pedidoId: campoTexto('Pedido não informado.'), destino: z.enum(ETAPAS), motivo: opcional });
export async function moverPedido(f: FormData) {
  return alterar((e, ctx) => mover(e, ctx, lerFormulario(Mover, f)));
}
const Acao = z.object({ pedidoId: campoTexto('Pedido não informado.'), texto: campoTexto('Escreva a próxima ação.'), data: z.iso.date('Escolha a data da próxima ação.') });
export async function concluirAcao(f: FormData) {
  return alterar((e, ctx) => concluir(e, ctx, lerFormulario(Acao, f)));
}

const Alvo = z.object({ pedidoId: campoTexto('Pedido não informado.') });
const Perda = Alvo.extend({ motivo: z.enum(MOTIVOS_PERDA, { error: 'Escolha o motivo.' }), detalhe: opcional });
export async function marcarPerda(f: FormData) {
  return alterar((e, ctx) => perda.marcarPerda(e, ctx, lerFormulario(Perda, f)));
}
export async function reabrirPerdido(f: FormData) {
  return alterar((e, ctx) => perda.reabrirPerdido(e, ctx, lerFormulario(Alvo, f).pedidoId));
}
