import type { Cliente } from '@/esquemas/espaco';

const simples = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Procura por nome, bairro, cidade, e-mail ou telefone, sem ligar para acentos. */
export function buscarClientes(clientes: Cliente[], termo: string): Cliente[] {
  const t = simples(termo.trim()), digitos = termo.replace(/\D/g, '');
  const lista = !t ? [...clientes] : clientes.filter((c) =>
    [c.nome, c.bairro, c.cidade, c.email].some((v) => v && simples(v).includes(t))
    || (digitos.length >= 3 && c.whatsapp?.replace(/\D/g, '').includes(digitos)));
  return lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
