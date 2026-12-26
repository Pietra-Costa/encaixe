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

/** Máscara durante a digitação. Só põe o sinal quando há número depois dele, para o apagar funcionar. */
export function mascararTelefone(t: string): string {
  const d = normalizarTelefone(t).slice(0, 11);
  if (d.length <= 2) return d && `(${d}`;
  const meio = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}${d.length > meio ? `-${d.slice(meio)}` : ''}`;
}
/** O que há de errado com o contato, ou nada. Vazio é aceito: quem exige um dos dois é a RN-02. */
export function erroDoTelefone(t: string): string | undefined {
  const d = normalizarTelefone(t);
  if (!d) return t.trim() ? 'Use só números, com DDD.' : undefined;
  return /^[1-9]{2}(9\d{8}|[2-8]\d{7})$/.test(d) ? undefined : 'Confira o DDD e o número.';
}
export function erroDoEmail(t: string): string | undefined {
  const e = normalizarEmail(t);
  return !e || /^[^@]+@[^@.]+(\.[^@.]+)*\.[a-z]{2,}$/.test(e) ? undefined : 'Falta uma parte do e-mail. Exemplo: ana@email.com';
}
