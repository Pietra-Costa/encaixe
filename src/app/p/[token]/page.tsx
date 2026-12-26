import type { Metadata } from 'next';
import { abrirProposta } from '@/app/acoes/proposta';
import { AoAbrir } from '@/componentes/crm/AoAbrir';
import { propostaVisivel } from '@/dominio/proposta';
import { vistaDaProposta } from '@/dominio/vista';
import { SecaoPropostaCliente } from '@/secoes/SecaoPropostaCliente';
import { carregarPorLink } from '@/servidor/espaco';

export async function generateMetadata({ params }: PageProps<'/p/[token]'>): Promise<Metadata> {
  const aberto = await carregarPorLink((await params).token);
  return { title: { absolute: aberto ? `Seu projeto | ${aberto.espaco.loja.nome}` : 'Link não encontrado' }, description: 'Veja o projeto em 3D e responda à loja.', robots: { index: false, follow: false }, referrer: 'no-referrer' };
}

export default async function PaginaDoCliente({ params, searchParams }: PageProps<'/p/[token]'>) {
  const { token } = await params, { previa } = await searchParams, aberto = await carregarPorLink(token);
  const proposta = aberto && propostaVisivel(aberto.espaco, aberto.pedido.id);
  if (!aberto || !proposta) return <main className="grid min-h-dvh place-content-center px-6"><h1 className="text-3xl font-bold">Este link não abre nenhuma proposta.</h1><p className="mt-3 text-lg">Ele pode estar incompleto. Peça um novo para a loja.</p></main>;
  return (
    <main className="min-h-dvh sm:py-8 print:py-0">
      {previa ? <p className="mx-auto mb-3 max-w-4xl px-5 py-2 text-texto-suave print:hidden">Você está vendo como o cliente. Esta visita não conta como abertura, mas os botões funcionam de verdade.</p> : <AoAbrir acao={abrirProposta} token={token} />}
      <div className="mx-auto max-w-4xl overflow-hidden border-borda sm:rounded-cartao sm:border print:border-0"><SecaoPropostaCliente vista={vistaDaProposta(aberto.espaco, aberto.pedido, proposta, aberto.agora)} token={token} /></div>
    </main>
  );
}
