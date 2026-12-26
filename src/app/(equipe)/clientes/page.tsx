import type { Metadata } from 'next';
import { ehFiltro } from '@/dominio/busca';
import { SecaoClientes } from '@/secoes/SecaoClientes';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Clientes' };

export default async function PaginaClientes({ searchParams }: PageProps<'/clientes'>) {
  const { espaco, agora } = await carregar();
  const { busca, filtro } = await searchParams;
  return <main className="px-4 py-6 sm:px-8 sm:py-8"><SecaoClientes espaco={espaco} busca={typeof busca === 'string' ? busca : ''} filtro={ehFiltro(filtro) ? filtro : 'todos'} agora={agora} /></main>;
}
