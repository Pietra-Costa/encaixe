'use server';

import { z } from 'zod';
import * as estoque from '@/dominio/estoque';
import { erroDoTelefone } from '@/dominio/contato';
import { UNIDADES } from '@/esquemas/espaco';
import { alterar } from '@/servidor/espaco';
import { campoTexto, lerFormulario, opcional } from '@/servidor/formulario';

const numero = (nome: string) => z.string().default('0').transform((t) => Number(t.replace(',', '.'))).pipe(z.number({ error: `Confira ${nome}.` }).min(0, `Confira ${nome}.`).max(100_000, `Confira ${nome}.`));
const Material = z.object({ chave: opcional, nome: campoTexto('Falta o nome do material.', 80), unidade: z.enum(UNIDADES, { error: 'Escolha a unidade.' }), estoque: numero('quanto tem'), minimo: numero('o mínimo'), fornecedorId: opcional });
const Chave = z.object({ chave: campoTexto('Material não informado.') });
const Id = z.object({ id: campoTexto('Item não informado.') });
const Fornecedor = z.object({
  id: opcional, nome: campoTexto('Falta o nome do fornecedor.', 80), vende: campoTexto('Conte o que ele vende.', 200),
  whatsapp: opcional.refine((t) => !t || !erroDoTelefone(t), 'Confira o DDD e o número do WhatsApp.'), email: opcional.refine((t) => !t || z.email().safeParse(t).success, 'Este e-mail parece incompleto.'),
  prazoDias: z.coerce.number({ error: 'Confira o prazo.' }).int('Confira o prazo.').min(0, 'Confira o prazo.').max(180, 'O prazo vai até 180 dias.'),
});
const Mensagem = z.object({ fornecedorId: campoTexto('Escolha o fornecedor.'), texto: campoTexto('Escreva a mensagem.', 4000) });

export async function salvarMaterial(f: FormData) {
  return alterar((e, ctx) => { const { chave, ...dados } = lerFormulario(Material, f); estoque.salvarMaterial(e, ctx, { chave, dados }); });
}
export async function excluirMaterial(f: FormData) {
  return alterar((e) => estoque.excluirMaterial(e, lerFormulario(Chave, f).chave));
}
export async function salvarFornecedor(f: FormData) {
  return alterar((e, ctx) => { const { id, ...dados } = lerFormulario(Fornecedor, f); estoque.salvarFornecedor(e, ctx, { id, dados }); });
}
export async function excluirFornecedor(f: FormData) {
  return alterar((e) => estoque.excluirFornecedor(e, lerFormulario(Id, f).id));
}
export async function enviarAoFornecedor(f: FormData) {
  return alterar((e, ctx) => estoque.conversarComFornecedor(e, ctx, { ...lerFormulario(Mensagem, f), autor: 'loja' }));
}
export async function responderComoFornecedor(f: FormData) {
  return alterar((e, ctx) => estoque.conversarComFornecedor(e, ctx, { ...lerFormulario(Mensagem, f), autor: 'fornecedor' }));
}
/** Só a quantidade vem da tela. Nome e unidade saem do estoque. */
export async function pedirCompra(f: FormData) {
  return alterar((e, ctx) => {
    const itens = estoque.linhasDoEstoque(e).flatMap(({ chave, nome, unidade }) => {
      const campo = `qtd.${chave}`, quantidade = f.has(campo) ? lerFormulario(z.object({ [campo]: numero('as quantidades') }), f)[campo]! : 0;
      return quantidade > 0 ? [{ chave, nome, unidade, quantidade }] : [];
    });
    return estoque.pedirCompra(e, ctx, { ...lerFormulario(Mensagem, f), itens });
  });
}
export async function encerrarCompra(f: FormData) {
  return alterar((e, ctx) => estoque.encerrarCompra(e, ctx, { ...lerFormulario(Id, f), recebida: f.get('situacao') === 'recebida' }));
}
