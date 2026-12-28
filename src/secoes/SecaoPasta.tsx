import { criarPedido, editarCliente, excluirCliente } from '@/app/acoes/clientes';
import { CamposCliente } from '@/componentes/crm/CamposCliente';
import { CamposPedido } from '@/componentes/crm/CamposPedido';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { BotaoLink } from '@/componentes/ui/Botao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { acharCliente } from '@/dominio/base';
import { formatarTelefone } from '@/dominio/contato';
import { pedidoAtual } from '@/dominio/conversa';
import type { Perfil } from '@/dominio/perfil';
import { ambientesComProjeto } from '@/dominio/proposta';
import { ROTULO_CANAL } from '@/dominio/rotulos';
import type { Cliente, Espaco } from '@/esquemas/espaco';
import { SecaoAnotacoes } from './SecaoAnotacoes';
import { SecaoPedido, SecaoPedidoResumido } from './SecaoPedido';

type Props = { espaco: Espaco; clienteId: string; agora: Date };
const dadosDe = (c: Cliente): [string, string | undefined][] => [
  ['WhatsApp', c.whatsapp && formatarTelefone(c.whatsapp)], ['E-mail', c.email], ['Chegou por', ROTULO_CANAL[c.canal]],
  ['Onde mora', [c.bairro, c.cidade].filter(Boolean).join(', ')], ['Prefere', c.preferenciaContato],
];

/** Coluna ao lado da conversa. */
export function SecaoPastaLateral({ espaco, clienteId, agora }: Props) {
  const c = acharCliente(espaco, clienteId), p = pedidoAtual(espaco, clienteId);
  return (
    <div className="grid content-start gap-5">
      {p ? <SecaoPedidoResumido espaco={espaco} pedido={p} agora={agora} /> : <EstadoVazio titulo="Nenhum pedido aberto">Abra a pasta para criar um.</EstadoVazio>}
      <SecaoAnotacoes espaco={espaco} clienteId={clienteId} agora={agora} />
      <dl className="grid gap-1 border-t border-borda pt-4">{dadosDe(c).filter(([, v]) => v).map(([r, v]) => <div key={r} className="flex justify-between gap-3"><dt className="text-texto-suave">{r}</dt><dd className="min-w-0 text-right break-words">{v}</dd></div>)}</dl>
      <BotaoLink href={`/clientes/${clienteId}`} variante="secundario">Abrir pasta completa</BotaoLink>
    </div>
  );
}

export function SecaoCabecalhoCliente({ espaco, clienteId, perfil }: Omit<Props, 'agora'> & { perfil: Perfil }) {
  const c = acharCliente(espaco, clienteId);
  return (
    <header>
      <BotaoLink href="/clientes" variante="discreto" tamanho="compacto" className="-ml-3">Todos os clientes</BotaoLink>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">{c.nome}</h1>
        <div className="flex flex-wrap gap-2">
          <BotaoLink href={`/atendimento?cliente=${clienteId}`} variante="secundario">Conversar</BotaoLink>
          <Dialogo titulo="Editar cliente" botao="Editar cliente" variante="discreto"><FormularioAcao acao={editarCliente} ocultos={{ id: c.id }} textoBotao="Salvar cliente"><CamposCliente cliente={c} /></FormularioAcao></Dialogo>
          <Dialogo titulo={`Novo pedido de ${c.nome}`} botao="Novo pedido" variante="discreto"><FormularioAcao acao={criarPedido} ocultos={{ clienteId: c.id }} textoBotao="Criar pedido"><CamposPedido parceiros={espaco.parceiros} /></FormularioAcao></Dialogo>
          {perfil === 'nivaldo' && (
            <Dialogo titulo={`Excluir ${c.nome}?`} botao="Excluir" rotuloBotao="Excluir cliente" variante="discreto">
              <FormularioAcao acao={excluirCliente} ocultos={{ id: c.id }} textoBotao="Excluir cliente e tudo dele" variante="perigo" irPara="/clientes"><p>Pedidos, propostas, mensagens e histórico também serão apagados. Não dá para desfazer.</p></FormularioAcao>
            </Dialogo>
          )}
        </div>
      </div>
      <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">{dadosDe(c).filter(([, v]) => v).map(([r, v]) => <div key={r} className="min-w-0"><dt className="text-sm text-texto-suave">{r}</dt><dd className="break-words">{v}</dd></div>)}</dl>
    </header>
  );
}

export function SecaoPedidos({ espaco, clienteId, agora }: Props) {
  const pedidos = espaco.pedidos.filter((p) => p.clienteId === clienteId).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)), primeiro = pedidos.find((p) => ambientesComProjeto(p).length);
  if (!pedidos.length) return <EstadoVazio titulo="Nenhum pedido aberto">Crie um pedido para registrar os ambientes e as medidas.</EstadoVazio>;
  return <div className="grid gap-6">{pedidos.map((p) => <SecaoPedido key={p.id} espaco={espaco} pedido={p} agora={agora} com3d={p === primeiro} />)}</div>;
}
