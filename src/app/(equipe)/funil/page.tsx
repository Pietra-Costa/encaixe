import type { Metadata } from 'next';
import { cartaoDoFunil } from '@/dominio/cartao';
import { SecaoFunil } from '@/secoes/SecaoFunil';
import { SecaoHoje } from '@/secoes/SecaoHoje';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Funil' };

export default async function PaginaFunil() {
  const { espaco, agora } = await carregar();
  return (
    <main className="px-4 py-6 sm:px-6">
      <h1 className="mb-5 text-3xl font-bold">Funil</h1>
      <SecaoHoje espaco={espaco} agora={agora} />
      <h2 className="mt-8 mb-3 text-xl font-bold">Vendas</h2>
      <SecaoFunil cartoes={espaco.pedidos.map((p) => cartaoDoFunil(espaco, p, agora))} />
    </main>
  );
}
