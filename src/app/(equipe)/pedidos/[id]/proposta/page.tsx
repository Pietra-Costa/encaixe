import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BotaoLink } from '@/componentes/ui/Botao';
import { acharCliente } from '@/dominio/base';
import { conversaDe } from '@/dominio/conversa';
import { naoDesenhoDoPedido } from '@/dominio/naoDesenho';
import { ambientesComProjeto, basesCompletas, basesDaProposta, descontoLivre, pendenciasDoEnvio, ultimaProposta } from '@/dominio/proposta';
import { vistaDaProposta } from '@/dominio/vista';
import type { DadosProposta } from '@/dominio/venda';
import { SecaoAcompanhamento } from '@/secoes/SecaoAcompanhamento';
import { SecaoGerador } from '@/secoes/SecaoGerador';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Proposta' };

export default async function PaginaProposta({ params, searchParams }: PageProps<'/pedidos/[id]/proposta'>) {
  const { espaco, perfil, agora } = await carregar(), { id } = await params, { nova } = await searchParams;
  const pedido = espaco.pedidos.find((p) => p.id === id);
  if (!pedido) redirect('/funil');
  const ultima = ultimaProposta(espaco, id), cliente = acharCliente(espaco, pedido.clienteId);
  if (!ultima && !ambientesComProjeto(pedido).length) redirect(`/pedidos/${id}/projeto`);
  const rascunho = ultima?.situacao === 'rascunho' ? ultima : undefined;
  const editar = pedido.etapa !== 'fechado' && !pedido.perda && ambientesComProjeto(pedido).length > 0 && (!ultima || rascunho || nova);
  const inicial: DadosProposta = ultima
    ? { ajuste: ultima.ajuste, motivo: ultima.motivo, mensagem: ultima.mensagem, mostrarPorAmbiente: ultima.mostrarPorAmbiente, mostrarDetalhes: ultima.mostrarDetalhes, duasOpcoes: ultima.duasOpcoes, entrada: ultima.entrada, parcelas: ultima.parcelas }
    : { ajuste: 0, mensagem: espaco.loja.textoProposta, mostrarPorAmbiente: true, entrada: 40, parcelas: 6 };
  const doCliente = conversaDe(espaco, cliente.id).filter((m) => m.autor === 'cliente').at(-1);
  return (
    <main className="px-4 py-5 sm:px-8">
      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="mr-auto text-2xl font-bold sm:text-3xl">Proposta de {cliente.nome}</h1>
        <BotaoLink href={`/pedidos/${id}/projeto`} variante="secundario" tamanho="compacto">Projeto</BotaoLink>
        <BotaoLink href={`/clientes/${cliente.id}`} variante="secundario" tamanho="compacto">Pasta</BotaoLink>
      </div>
      {editar || !ultima
        ? <SecaoGerador
            key={rascunho?.id ?? 'nova'} pedidoId={id} perfil={perfil} inicial={inicial} autorizacao={rascunho?.autorizacao} temRascunho={Boolean(rascunho)}
            vista={vistaDaProposta(espaco, pedido, { id: 'previa', pedidoId: id, versao: 1, situacao: 'rascunho', autorizacao: 'dispensada', aberturas: 0, mostrarDetalhes: true, duasOpcoes: false, ...inicial, motivo: undefined }, agora)}
            bases={basesDaProposta(espaco, pedido)} completas={basesCompletas(espaco, pedido)} descontoLivre={descontoLivre(espaco, pedido)} pendencias={pendenciasDoEnvio(pedido)}
            canal={doCliente?.canal ?? (cliente.whatsapp ? 'whatsapp' : 'email')} naoContatar={cliente.naoContatar} fora={naoDesenhoDoPedido(espaco, pedido)} nome={cliente.nome.split(' ')[0]!} valorPretendido={pedido.valorPretendido}
          />
        : <SecaoAcompanhamento espaco={espaco} pedido={pedido} proposta={ultima} agora={agora} />}
    </main>
  );
}
