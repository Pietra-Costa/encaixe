import 'server-only';
import { depositoLocal } from './depositoLocal';
import { depositoSupabase } from './depositoSupabase';

export type LinkDePedido = { token: string; espacoId: string; pedidoId: string };
export type Gravado = { dados: unknown; versao: number };

/** Onde os espaços ficam guardados. O restante do app não sabe qual está em uso. */
export interface Deposito {
  criar(dados: unknown): Promise<string>;
  ler(id: string): Promise<Gravado | null>;
  /** Grava só se ninguém gravou antes. Devolve false em caso de conflito. */
  gravar(id: string, dados: unknown, versaoLida: number): Promise<boolean>;
  /** Links do cliente: cada código dá acesso a um pedido só (RN-34). */
  criarLinks(links: LinkDePedido[]): Promise<void>;
  lerLink(token: string): Promise<{ espacoId: string; pedidoId: string } | null>;
}

let atual: Deposito | undefined;

export function deposito(): Deposito {
  if (atual) return atual;
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: chave, VERCEL } = process.env;
  if (url && chave) return (atual = depositoSupabase(url, chave));
  if (VERCEL) throw new Error('Configure SUPABASE_URL e SUPABASE_SECRET_KEY na Vercel.');
  return (atual = depositoLocal());
}
