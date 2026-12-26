import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BotaoLink } from '@/componentes/ui/Botao';
import { SecaoHistorico } from '@/secoes/SecaoHistorico';
import { SecaoPasta } from '@/secoes/SecaoPasta';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Pasta do cliente' };

export default async function PaginaPasta({ params }: PageProps<'/clientes/[id]'>) {
  const { espaco, perfil, agora } = await carregar();
  const { id } = await params;
  const cliente = espaco.clientes.find((c) => c.id === id);
  if (!cliente) redirect('/clientes');
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{cliente.nome}</h1>
        <BotaoLink href={`/atendimento?cliente=${id}`}>Abrir conversa</BotaoLink>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <SecaoPasta espaco={espaco} clienteId={id} perfil={perfil} agora={agora} className="grid" />
        <SecaoHistorico espaco={espaco} clienteId={id} agora={agora} />
      </div>
    </main>
  );
}
