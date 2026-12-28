import type { Cliente, Espaco } from '@/esquemas/espaco';
import { esperandoDesde, pedidoAtual } from './conversa';
import { ultimaProposta } from './proposta';

const simples = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Procura por nome, bairro, cidade, e-mail ou telefone, sem ligar para acentos. */
export function buscarClientes(clientes: Cliente[], termo: string): Cliente[] {
  const t = simples(termo.trim()), digitos = termo.replace(/\D/g, '');
  const lista = !t ? [...clientes] : clientes.filter((c) =>
    [c.nome, c.bairro, c.cidade, c.email].some((v) => v && simples(v).includes(t))
    || (digitos.length >= 3 && c.whatsapp?.replace(/\D/g, '').includes(digitos)));
  return lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export const FILTROS = { todos: 'Todos', esperando: 'Esperando resposta', projeto: 'Com projeto', proposta: 'Com proposta', fechados: 'Fechados', perdidos: 'Não fecharam' } as const;
export type Filtro = keyof typeof FILTROS;
export const ehFiltro = (v: unknown): v is Filtro => typeof v === 'string' && Object.hasOwn(FILTROS, v);

export function filtrarClientes(e: Espaco, clientes: Cliente[], filtro: Filtro): Cliente[] {
  return clientes.filter((c) => {
    const p = pedidoAtual(e, c.id);
    switch (filtro) {
      case 'todos': return true;
      case 'esperando': return Boolean(esperandoDesde(e, c.id));
      case 'projeto': return Boolean(p?.ambientes.some((a) => a.projeto));
      case 'proposta': return Boolean(p && ultimaProposta(e, p.id));
      case 'fechados': return p?.etapa === 'fechado';
      case 'perdidos': return Boolean(p?.perda);
    }
  });
}
