import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SecaoHistorico } from '@/secoes/SecaoHistorico';
import { SecaoCabecalhoCliente, SecaoPedidos } from '@/secoes/SecaoPasta';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Pasta do cliente' };

export default async function PaginaPasta({ params }: PageProps<'/clientes/[id]'>) {
  const { espaco, perfil, agora } = await carregar();
  const { id } = await params;
  if (!espaco.clientes.some((c) => c.id === id)) redirect('/clientes');
  return (
    <main className="mx-auto grid grid-cols-1 max-w-7xl gap-7 px-4 py-6 sm:px-8 sm:py-8">
      <SecaoCabecalhoCliente espaco={espaco} clienteId={id} perfil={perfil} />
      <SecaoPedidos espaco={espaco} clienteId={id} agora={agora} />
      <SecaoHistorico espaco={espaco} clienteId={id} agora={agora} />
    </main>
  );
}
