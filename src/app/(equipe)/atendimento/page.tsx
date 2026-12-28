import type { Metadata } from 'next';
import { FixarConversa } from '@/componentes/crm/FixarConversa';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { ConteudoGaveta, Gaveta } from '@/componentes/ui/Gaveta';
import { filaDeAtendimento } from '@/dominio/conversa';
import { SecaoConversa } from '@/secoes/SecaoConversa';
import { SecaoFila } from '@/secoes/SecaoFila';
import { SecaoPastaLateral } from '@/secoes/SecaoPasta';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Atendimento' };

export default async function PaginaAtendimento({ searchParams }: PageProps<'/atendimento'>) {
  const { espaco, agora } = await carregar();
  const { cliente } = await searchParams;
  const escolhido = espaco.clientes.find((c) => c.id === cliente)?.id;
  // No celular a fila e a conversa são telas separadas. No computador, a primeira da fila já abre.
  const abertoId = escolhido ?? filaDeAtendimento(espaco)[0]?.clienteId;
  return (
    <Gaveta>
      {!escolhido && abertoId && <FixarConversa clienteId={abertoId} />}
      <main className="grid h-[calc(100dvh-7.5rem)] grid-rows-[minmax(0,1fr)] lg:h-dvh lg:grid-cols-[20rem_minmax(0,1fr)_auto]">
        <SecaoFila espaco={espaco} agora={agora} abertoId={abertoId} className={`border-r border-borda lg:flex ${escolhido ? 'hidden' : 'flex'}`} />
        {abertoId ? (
          <>
            <SecaoConversa espaco={espaco} clienteId={abertoId} agora={agora} className={`lg:flex ${escolhido ? 'flex' : 'hidden'}`} />
            <ConteudoGaveta titulo="Detalhes"><SecaoPastaLateral espaco={espaco} clienteId={abertoId} agora={agora} /></ConteudoGaveta>
          </>
        ) : <div className="hidden p-6 lg:block"><EstadoVazio titulo="Nenhum cliente ainda">Cadastre o primeiro em Clientes.</EstadoVazio></div>}
      </main>
    </Gaveta>
  );
}
