import 'server-only';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import semente from '@dados/espaco.json';
import loja from '@dados/loja.json';
import { ErroDeRegra, type Contexto } from '@/dominio/base';
import type { Resultado } from '@/dominio/resultado';
import { resolverDatas } from '@/dominio/semente';
import { EsquemaEspaco, type Espaco } from '@/esquemas/espaco';
import { deposito } from './deposito';
import { guardarEspaco, lerSessao } from './sessao';

const TENTATIVAS = 3;
const espacoNovo = () => EsquemaEspaco.parse(resolverDatas({ ...semente, loja }, new Date()));

async function lerEspaco(id: string): Promise<{ espaco: Espaco; versao: number } | null> {
  const gravado = await deposito().ler(id);
  const lido = EsquemaEspaco.safeParse(gravado?.dados);
  return gravado && lido.success ? { espaco: lido.data, versao: gravado.versao } : null;
}

/** RN-60: cada visitante usa a própria cópia dos dados. */
export async function garantirEspaco() {
  const { espacoId } = await lerSessao();
  if (espacoId && (await lerEspaco(espacoId))) return;
  await guardarEspaco(await deposito().criar(espacoNovo()));
}

/** Para as páginas da equipe. Uma leitura por requisição. */
export const carregar = cache(async () => {
  const { perfil, espacoId } = await lerSessao();
  const lido = perfil && espacoId ? await lerEspaco(espacoId) : null;
  if (!perfil || !lido) redirect('/');
  return { espaco: lido.espaco, perfil, agora: new Date() };
});

/** Toda gravação passa por aqui: perfil, regra, validação e conflito entre abas. */
export async function alterar(regra: (e: Espaco, ctx: Contexto) => string | void): Promise<Resultado> {
  const { perfil, espacoId } = await lerSessao();
  if (!perfil || !espacoId) return { ok: false, erro: 'Sua sessão terminou. Entre de novo.' };
  for (let i = 0; i < TENTATIVAS; i++) {
    const lido = await lerEspaco(espacoId);
    if (!lido) return { ok: false, erro: 'Não encontramos seus dados. Entre de novo.' };
    let id: string | void;
    try {
      id = regra(lido.espaco, { autor: perfil, agora: new Date(), novoId: randomUUID });
    } catch (erro) {
      if (erro instanceof ErroDeRegra) return { ok: false, erro: erro.message, ...erro.detalhe };
      throw erro;
    }
    if (await deposito().gravar(espacoId, EsquemaEspaco.parse(lido.espaco), lido.versao)) {
      revalidatePath('/', 'layout');
      return { ok: true, id: id ?? undefined };
    }
  }
  return { ok: false, erro: 'Outra aba salvou ao mesmo tempo. Tente de novo.' };
}

export const recomecar = () => alterar((e) => { Object.assign(e, espacoNovo()); });
