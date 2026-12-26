import 'server-only';
import { randomBytes, randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import semente from '@dados/espaco.json';
import loja from '@dados/loja.json';
import { ErroDeRegra, type Contexto } from '@/dominio/base';
import type { Resultado } from '@/dominio/resultado';
import { completarSemente, resolverDatas } from '@/dominio/semente';
import { EsquemaEspaco, type Autor, type Espaco } from '@/esquemas/espaco';
import { deposito } from './deposito';
import { guardarEspaco, lerSessao } from './sessao';

const TENTATIVAS = 3;
type Regra = (e: Espaco, ctx: Contexto) => string | void;

/** 192 bits aleatórios: impossível de adivinhar (RN-34). */
export const novoToken = () => randomBytes(24).toString('base64url');
const FORMATO_TOKEN = /^[\w-]{32}$/;

function espacoNovo(): Espaco {
  const agora = new Date();
  return completarSemente(EsquemaEspaco.parse(resolverDatas({ ...semente, loja }, agora)), agora, novoToken);
}
const linksDe = (e: Espaco, espacoId: string) => e.pedidos.flatMap((p) => (p.token ? [{ token: p.token, espacoId, pedidoId: p.id }] : []));

async function lerEspaco(id: string): Promise<{ espaco: Espaco; versao: number } | null> {
  const gravado = await deposito().ler(id);
  const lido = EsquemaEspaco.safeParse(gravado?.dados);
  return gravado && lido.success ? { espaco: lido.data, versao: gravado.versao } : null;
}

/** RN-60: cada visitante usa a própria cópia dos dados. */
export async function garantirEspaco() {
  const { espacoId } = await lerSessao();
  if (espacoId && (await lerEspaco(espacoId))) return;
  const novo = espacoNovo(), id = await deposito().criar(novo);
  await deposito().criarLinks(linksDe(novo, id));
  await guardarEspaco(id);
}

/** Para as páginas da equipe. Uma leitura por requisição. */
export const carregar = cache(async () => {
  const { perfil, espacoId } = await lerSessao();
  const lido = perfil && espacoId ? await lerEspaco(espacoId) : null;
  if (!perfil || !lido) redirect('/');
  return { espaco: lido.espaco, perfil, agora: new Date() };
});

/** Para a página do cliente, que não tem sessão: só o código do link. */
export const carregarPorLink = cache(async (token: string) => {
  const link = FORMATO_TOKEN.test(token) ? await deposito().lerLink(token) : null;
  const lido = link && (await lerEspaco(link.espacoId));
  const pedido = lido?.espaco.pedidos.find((p) => p.id === link?.pedidoId && p.token === token);
  return link && lido && pedido ? { espacoId: link.espacoId, espaco: lido.espaco, pedido, agora: new Date() } : null;
});

/** Toda gravação passa por aqui: regra, validação e conflito entre abas. */
async function gravar(espacoId: string, autor: Autor, regra: Regra): Promise<Resultado> {
  for (let i = 0; i < TENTATIVAS; i++) {
    const lido = await lerEspaco(espacoId);
    if (!lido) return { ok: false, erro: 'Não encontramos seus dados. Entre de novo.' };
    let id: string | void;
    try {
      id = regra(lido.espaco, { autor, agora: new Date(), novoId: randomUUID });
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

export async function alterar(regra: Regra): Promise<Resultado> {
  const { perfil, espacoId } = await lerSessao();
  return perfil && espacoId ? gravar(espacoId, perfil, regra) : { ok: false, erro: 'Sua sessão terminou. Entre de novo.' };
}
/** RN-34: o link só alcança o próprio pedido. */
export async function alterarPorLink(token: string, regra: (e: Espaco, ctx: Contexto, pedidoId: string) => void): Promise<Resultado> {
  const aberto = await carregarPorLink(token);
  if (!aberto) return { ok: false, erro: 'Este link não existe mais. Peça um novo para a loja.' };
  return gravar(aberto.espacoId, 'cliente', (e, ctx) => regra(e, ctx, aberto.pedido.id));
}

export async function recomecar(): Promise<Resultado> {
  const { espacoId } = await lerSessao(), novo = espacoNovo();
  if (espacoId) await deposito().criarLinks(linksDe(novo, espacoId));
  return alterar((e) => { Object.assign(e, novo); });
}
/** Garante que o pedido tenha um link antes do envio. O mesmo vale para todas as versões (RN-33). */
export async function linkDoPedido(pedidoId: string): Promise<string> {
  const { espaco } = await carregar(), { espacoId } = await lerSessao(), atual = espaco.pedidos.find((p) => p.id === pedidoId)?.token;
  if (atual || !espacoId) return atual ?? '';
  const token = novoToken();
  await deposito().criarLinks([{ token, espacoId, pedidoId }]);
  return token;
}
