import type { Metadata } from 'next';
import { cartaoDoFunil } from '@/dominio/cartao';
import { SecaoFunil } from '@/secoes/SecaoFunil';
import { SecaoNaoFecharam } from '@/secoes/SecaoPerdas';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Funil' };

export default async function PaginaFunil() {
  const { espaco, agora } = await carregar();
  // Dentro da etapa, quem precisa de ação primeiro vem no alto.
  const cartoes = espaco.pedidos.filter((p) => !p.perda).sort((a, b) => (a.proximaAcao?.data ?? '9').localeCompare(b.proximaAcao?.data ?? '9')).map((p) => cartaoDoFunil(espaco, p, agora));
  return (
    <main className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="relative">
      <h1 className="text-2xl font-bold sm:text-3xl">Funil</h1>
      <p className="mt-1 mb-5 text-texto-suave">Mude o pedido de etapa quando ele avançar. Se faltar algo, eu aviso.</p>
      <SecaoFunil cartoes={cartoes} />
      </div>
      <SecaoNaoFecharam espaco={espaco} agora={agora} />
    </main>
  );
}
