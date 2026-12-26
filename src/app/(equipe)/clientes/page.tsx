import type { Metadata } from 'next';
import { SecaoClientes } from '@/secoes/SecaoClientes';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Clientes' };

export default async function PaginaClientes({ searchParams }: PageProps<'/clientes'>) {
  const { espaco, agora } = await carregar();
  const { busca } = await searchParams;
  return <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6"><SecaoClientes espaco={espaco} busca={typeof busca === 'string' ? busca : ''} agora={agora} /></main>;
}
