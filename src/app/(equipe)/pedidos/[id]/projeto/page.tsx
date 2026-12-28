import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { precificar } from '@/app/acoes/projeto';
import { Aviso } from '@/componentes/ui/Aviso';
import { BotaoLink } from '@/componentes/ui/Botao';
import { acharCliente } from '@/dominio/base';
import { conversaDe } from '@/dominio/conversa';
import { lerConversa } from '@/dominio/leitura';
import { emLista, naoDesenhoDoPedido } from '@/dominio/naoDesenho';
import { desenhoCompleto, semOriginal } from '@/dominio/projeto';
import { ROTULO_AMBIENTE } from '@/dominio/rotulos';
import { degrausDaTrena } from '@/dominio/trena';
import { SecaoEditor } from '@/secoes/SecaoEditor';
import { SecaoMontagem } from '@/secoes/SecaoMontagem';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Projeto' };

export default async function PaginaProjeto({ params, searchParams }: PageProps<'/pedidos/[id]/projeto'>) {
  const { espaco, agora } = await carregar();
  const { id } = await params, { ambiente: pedidoAmbiente } = await searchParams;
  const pedido = espaco.pedidos.find((p) => p.id === id);
  if (!pedido) redirect('/funil');
  const cliente = acharCliente(espaco, pedido.clienteId), novo = pedidoAmbiente === 'novo';
  const ambiente = novo ? undefined : pedido.ambientes.find((a) => a.id === pedidoAmbiente) ?? pedido.ambientes.find((a) => a.projeto) ?? pedido.ambientes[0];
  const titulo = ambiente ? `${ROTULO_AMBIENTE[ambiente.tipo]} de ${cliente.nome}` : `Projeto de ${cliente.nome}`, projeto = ambiente?.projeto;
  const protegidos = projeto?.original.modulos.filter((m) => m.tipo === 'ilha').map((m) => m.id) ?? [], mensagens = conversaDe(espaco, cliente.id).filter((m) => m.autor === 'cliente');
  const preco = projeto && (await precificar(semOriginal(projeto)));
  const fora = novo || pedido.etapa === 'fechado' ? [] : naoDesenhoDoPedido(espaco, pedido);
  return (
    <main className="px-4 py-5 sm:px-8">
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="mr-auto text-2xl font-bold sm:text-3xl">{titulo}</h1>
        {(pedido.ambientes.length > 1 || (novo && pedido.ambientes.length > 0)) && (
          <nav aria-label="Ambientes" className="flex flex-wrap gap-1.5">{pedido.ambientes.map((a) => <BotaoLink key={a.id} href={`/pedidos/${id}/projeto?ambiente=${a.id}`} variante={a === ambiente ? 'escolhido' : 'discreto'} aria-current={a === ambiente ? 'page' : undefined} tamanho="compacto">{ROTULO_AMBIENTE[a.tipo]}</BotaoLink>)}</nav>
        )}
        {projeto && pedido.etapa !== 'fechado' && <BotaoLink href={`/pedidos/${id}/projeto?ambiente=novo`} variante="discreto" tamanho="compacto">Outro ambiente</BotaoLink>}
        <BotaoLink href={`/clientes/${cliente.id}`} variante="secundario" tamanho="compacto">Pasta</BotaoLink>
      </div>
      {fora.length > 0 && (
        <Aviso titulo={`Ainda não desenho: ${emLista(fora)}.`} className="mb-4 border-l-4 border-marca">
          O preço também não inclui. {projeto ? `Combine com ${cliente.nome.split(' ')[0]} antes de enviar a proposta.` : 'Ao usar este projeto, isso fica anotado no histórico para a loja conferir.'}
        </Aviso>
      )}
      {ambiente && projeto && preco && ambiente.largura && ambiente.altura
        ? <SecaoEditor key={ambiente.id} pedidoId={id} ambienteId={ambiente.id} titulo={titulo} nome={cliente.nome.split(' ')[0]!} projeto={projeto} largura={ambiente.largura.valor} altura={ambiente.altura.valor} valorPretendido={pedido.valorPretendido} precoInicial={preco} protegidosIniciais={protegidos} degrausIniciais={degrausDaTrena(desenhoCompleto(projeto), espaco.loja, protegidos)} fechado={pedido.etapa === 'fechado'} />
        : <SecaoMontagem key={ambiente?.id ?? 'novo'} pedidoId={id} cliente={{ id: cliente.id, nome: cliente.nome, naoContatar: cliente.naoContatar, canal: mensagens.at(-1)?.canal ?? (cliente.whatsapp ? 'whatsapp' : 'email') }} mensagens={mensagens} leitura={novo ? { sugestoes: [], conflitos: [], duvida: [], paredes: [] } : lerConversa(mensagens, agora)} ambiente={ambiente} valorAtual={pedido.valorPretendido} />}
    </main>
  );
}
