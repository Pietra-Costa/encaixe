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
    async criarLinks(links) {
      if (!links.length) return;
      const { error } = await banco.from('links').insert(links.map((l) => ({ token: l.token, espaco_id: l.espacoId, pedido_id: l.pedidoId, tipo: 'proposta' })));
      if (error) falhar('criar o link', error.message);
    },
    async lerLink(token) {
      const { data, error } = await banco.from('links').select('espaco_id, pedido_id').eq('token', token).eq('tipo', 'proposta').maybeSingle();
      if (error) falhar('ler o link', error.message);
      return data && { espacoId: data.espaco_id as string, pedidoId: data.pedido_id as string };
    },
  };
}
