'use server';

import { z } from 'zod';
import { exigirNivaldo } from '@/dominio/base';
import { lerMoeda } from '@/dominio/formato';
import { EsquemaLoja } from '@/esquemas/espaco';
import { alterar } from '@/servidor/espaco';
import { campoTexto, lerFormulario } from '@/servidor/formulario';

const cor = z.string({ error: 'Escolha a cor.' }).regex(/^#[0-9a-f]{6}$/i, 'Escolha uma cor válida.');
const percentual = (nome: string) => z.coerce.number({ error: `Confira ${nome}.` }).min(0, `Confira ${nome}.`).max(80, `${nome}: até 80%.`);
const dias = z.coerce.number({ error: 'Confira os dias.' }).int().min(1, 'Use pelo menos 1 dia.').max(90, 'Use até 90 dias.');
const dinheiro = z.string({ error: 'Preencha todos os preços.' }).transform((t, ctx) => { const v = lerMoeda(t); if (v === null) { ctx.addIssue({ code: 'custom', message: `Não entendi o preço "${t}".` }); return z.NEVER; } return v; });
const Formulario = z.object({
  nome: campoTexto('Falta o nome da loja.', 60), contato: campoTexto('Falta o contato.', 60), textoProposta: campoTexto('Falta o texto da proposta.', 500), corPrincipal: cor, corApoio: cor,
  margemPadrao: percentual('A margem padrão'), margemMinima: percentual('A margem mínima'), limiteDescontoRute: percentual('O limite da Rute'), diasRetorno: dias, diasValidade: dias,
  chapaBranco: dinheiro, chapaMadeirado: dinheiro, chapaLaca: dinheiro, portaSimples: dinheiro, portaAmortecida: dinheiro, gavetaSimples: dinheiro, gavetaAmortecida: dinheiro, hora: dinheiro,
}).refine((l) => l.margemMinima <= l.margemPadrao, 'A margem mínima não pode passar da padrão.');

/** RN-24: vale para rascunhos. O que já foi enviado tem o próprio retrato. */
export async function salvarLoja(f: FormData) {
  return alterar((e, ctx) => {
    exigirNivaldo(ctx, 'Mudar a loja');
    const { chapaBranco, chapaMadeirado, chapaLaca, portaSimples, portaAmortecida, gavetaSimples, gavetaAmortecida, hora, ...resto } = lerFormulario(Formulario, f);
    e.loja = EsquemaLoja.parse({ ...resto, precos: { chapa: { branco: chapaBranco, madeirado: chapaMadeirado, laca: chapaLaca }, porta: { simples: portaSimples, amortecida: portaAmortecida }, gaveta: { simples: gavetaSimples, amortecida: gavetaAmortecida }, hora } });
  });
}
