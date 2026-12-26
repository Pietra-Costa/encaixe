import type { Cliente } from '@/esquemas/espaco';

export function normalizarTelefone(t: string): string {
  const d = t.replace(/\D/g, '');
  return d.length >= 12 && d.startsWith('55') ? d.slice(2) : d;
}
export const normalizarEmail = (t: string) => t.replace(/\s/g, '').toLowerCase();

/** RN-03 */
export function acharDuplicado(clientes: Cliente[], contato: { whatsapp?: string; email?: string }, ignorarId?: string): Cliente | undefined {
  const tel = contato.whatsapp && normalizarTelefone(contato.whatsapp);
  const mail = contato.email && normalizarEmail(contato.email);
  return clientes.find((c) => c.id !== ignorarId
    && ((tel && c.whatsapp && normalizarTelefone(c.whatsapp) === tel) || (mail && c.email && normalizarEmail(c.email) === mail)));
}

export function formatarTelefone(t: string): string {
  const m = /^(\d{2})(\d{4,5})(\d{4})$/.exec(normalizarTelefone(t));
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : t;
}
