import type { Metadata } from 'next';
import { cartaoDoFunil } from '@/dominio/cartao';
import { SecaoFunil } from '@/secoes/SecaoFunil';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Funil' };

export default async function PaginaFunil() {
  const { espaco, agora } = await carregar();
  // Dentro da etapa, quem precisa de ação primeiro vem no alto.
  const cartoes = [...espaco.pedidos].sort((a, b) => (a.proximaAcao?.data ?? '9').localeCompare(b.proximaAcao?.data ?? '9')).map((p) => cartaoDoFunil(espaco, p, agora));
  return (
    <main className="px-4 py-6 sm:px-8 sm:py-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Funil</h1>
      <p className="mt-1 mb-5 text-texto-suave">Do primeiro oi à venda. Arraste um pedido ou use Mover: se faltar algo, eu aviso o quê.</p>
      <SecaoFunil cartoes={cartoes} />
    </main>
  );
}
