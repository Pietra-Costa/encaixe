import 'server-only';
import { z } from 'zod';
import { ErroDeRegra } from '@/dominio/base';
import { lerMedida, lerMoeda } from '@/dominio/formato';

/** Lê um formulário: campos vazios viram ausentes, e erros viram frases claras. */
export function lerFormulario<T extends z.ZodObject>(esquema: T, f: FormData): z.output<T> {
  // Toda chave do esquema entra, mesmo vazia: assim apagar um campo apaga o valor gravado.
  const bruto: Record<string, unknown> = Object.fromEntries(Object.keys(esquema.shape).map((c) => [c, undefined]));
  for (const chave of new Set(f.keys())) {
    const valores = f.getAll(chave).filter((v) => typeof v === 'string').map((v) => v.trim()).filter(Boolean);
    if (valores.length) bruto[chave] = chave.endsWith('[]') ? valores : valores[0];
  }
  const lido = esquema.safeParse(bruto);
  if (!lido.success) throw new ErroDeRegra(lido.error.issues[0]?.message ?? 'Confira os campos.');
  return lido.data;
}

export const campoTexto = (falta: string, max = 200) => z.string({ error: falta }).max(max, `Use até ${max} caracteres.`);
export const opcional = z.string().max(500, 'Use até 500 caracteres.').optional();
export const campoMoeda = z.string().optional().transform((t, ctx) => {
  if (!t) return undefined;
  const v = lerMoeda(t);
  if (v === null) { ctx.addIssue({ code: 'custom', message: `Não entendi o valor "${t}". Tente 15.000 ou 15 mil.` }); return z.NEVER; }
  return v;
});
export const campoMedida = (nome: string) => z.string().optional().transform((t, ctx) => {
  if (!t) return undefined;
  const v = lerMedida(t);
  if (v === null) { ctx.addIssue({ code: 'custom', message: `Não entendi a ${nome} "${t}". Tente 3,20 m ou 320 cm.` }); return z.NEVER; }
  return v;
});
