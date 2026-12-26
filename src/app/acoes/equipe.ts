'use server';

import { z } from 'zod';
import { erroDoTelefone } from '@/dominio/contato';
import * as equipe from '@/dominio/equipe';
import { PAPEIS, type Pedido } from '@/esquemas/espaco';
import { alterar } from '@/servidor/espaco';
import { campoTexto, lerFormulario, opcional } from '@/servidor/formulario';

const Pessoa = z.object({
  id: opcional, nome: campoTexto('Falta o nome.', 80), funcao: campoTexto('Falta a função.', 80), whatsapp: opcional.refine((t) => !t || !erroDoTelefone(t), 'Confira o DDD e o número do WhatsApp.'),
  'papeis[]': z.array(z.enum(PAPEIS), { error: 'Marque pelo menos uma tarefa.' }).min(1, 'Marque pelo menos uma tarefa.'),
});
const DoPedido = z.object({ pedidoId: campoTexto('Pedido não informado.') });

export async function salvarPessoa(f: FormData) {
  return alterar((e, ctx) => { const { id, 'papeis[]': papeis, ...resto } = lerFormulario(Pessoa, f); equipe.salvarPessoa(e, ctx, { id, dados: { ...resto, papeis } }); });
}
export async function excluirPessoa(f: FormData) {
  return alterar((e) => equipe.excluirPessoa(e, lerFormulario(z.object({ id: campoTexto('Pessoa não informada.') }), f).id));
}
export async function definirEquipe(f: FormData) {
  return alterar((e, ctx) => {
    const escolhida: Pedido['equipe'] = {};
    for (const papel of PAPEIS) { const id = lerFormulario(z.object({ [papel]: opcional }), f)[papel]; if (id) escolhida[papel] = id; }
    equipe.definirEquipe(e, ctx, { ...lerFormulario(DoPedido, f), equipe: escolhida });
  });
}
export async function marcarMedicao(f: FormData) {
  return alterar((e, ctx) => equipe.marcarMedicao(e, ctx, lerFormulario(DoPedido.extend({ data: z.iso.date('Escolha a data da visita.') }), f)));
}
