import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Deposito } from './deposito';

export function depositoSupabase(url: string, chave: string): Deposito {
  const banco = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
  const falhar = (acao: string, detalhe: string): never => { throw new Error(`Supabase, ao ${acao}: ${detalhe}`); };
  return {
    async criar(dados) {
      const { data, error } = await banco.from('espacos').insert({ dados }).select('id').single();
      return error ? falhar('criar', error.message) : (data.id as string);
    },
    async ler(id) {
      const { data, error } = await banco.from('espacos').select('dados, versao').eq('id', id).maybeSingle();
      return error ? falhar('ler', error.message) : data;
    },
    async gravar(id, dados, versaoLida) {
      const { data, error } = await banco.from('espacos')
        .update({ dados, versao: versaoLida + 1, atualizado_em: new Date().toISOString() })
        .eq('id', id).eq('versao', versaoLida).select('id');
      return error ? falhar('gravar', error.message) : data.length === 1;
    },
  };
}
