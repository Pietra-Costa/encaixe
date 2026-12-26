import type { Metadata } from 'next';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { filaDeAtendimento } from '@/dominio/conversa';
import { SecaoConversa } from '@/secoes/SecaoConversa';
import { SecaoFila } from '@/secoes/SecaoFila';
import { SecaoPasta } from '@/secoes/SecaoPasta';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Atendimento' };

export default async function PaginaAtendimento({ searchParams }: PageProps<'/atendimento'>) {
  const { espaco, perfil, agora } = await carregar();
  const { cliente } = await searchParams;
  const escolhido = espaco.clientes.find((c) => c.id === cliente)?.id;
  // No celular a fila e a conversa são telas separadas. No computador, a primeira da fila já abre.
  const abertoId = escolhido ?? filaDeAtendimento(espaco)[0]?.clienteId;
  return (
    <main className="grid h-[calc(100dvh-6.5rem)] grid-rows-[minmax(0,1fr)] sm:h-[calc(100dvh-4.25rem)] lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_23rem]">
      <SecaoFila espaco={espaco} agora={agora} abertoId={abertoId} className={`border-r border-borda lg:flex ${escolhido ? 'hidden' : 'flex'}`} />
      {abertoId ? (
        <>
          <SecaoConversa espaco={espaco} clienteId={abertoId} agora={agora} className={`lg:flex ${escolhido ? 'flex' : 'hidden'}`} />
          <SecaoPasta espaco={espaco} clienteId={abertoId} perfil={perfil} agora={agora} className="hidden overflow-y-auto border-l border-borda p-5 xl:grid" />
        </>
      ) : <div className="hidden p-6 lg:block"><EstadoVazio titulo="Nenhum cliente ainda">Cadastre o primeiro em Clientes.</EstadoVazio></div>}
    </main>
  );
}
