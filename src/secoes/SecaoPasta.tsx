import { criarPedido, editarCliente, excluirCliente } from '@/app/acoes/clientes';
import { CamposCliente } from '@/componentes/crm/CamposCliente';
import { CamposPedido } from '@/componentes/crm/CamposPedido';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { acharCliente } from '@/dominio/base';
import { formatarTelefone } from '@/dominio/contato';
import type { Perfil } from '@/dominio/perfil';
import { ROTULO_CANAL } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';
import { SecaoPedido } from './SecaoPedido';

/** Dados do cliente e seus pedidos. Aparece ao lado da conversa e na página da pasta. */
export function SecaoPasta({ espaco, clienteId, perfil, agora, className = '' }: { espaco: Espaco; clienteId: string; perfil: Perfil; agora: Date; className?: string }) {
  const c = acharCliente(espaco, clienteId);
  const pedidos = espaco.pedidos.filter((p) => p.clienteId === clienteId).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  const dados: [string, string | undefined][] = [
    ['WhatsApp', c.whatsapp && formatarTelefone(c.whatsapp)], ['E-mail', c.email], ['Chegou por', ROTULO_CANAL[c.canal]],
    ['Onde mora', [c.bairro, c.cidade].filter(Boolean).join(', ')], ['Prefere', c.preferenciaContato],
  ];
  return (
    <section aria-label={`Pasta de ${c.nome}`} className={`content-start gap-4 ${className}`}>
      <div>
        <h2 className="text-xl font-bold">Pasta</h2>
        <dl className="mt-2">
          {dados.filter(([, v]) => v).map(([r, v]) => <div key={r} className="flex justify-between gap-3"><dt className="text-texto-suave">{r}</dt><dd className="min-w-0 text-right break-words">{v}</dd></div>)}
        </dl>
        <div className="mt-3 flex flex-wrap gap-2">
          <Dialogo titulo="Editar cliente" botao="Editar cliente" variante="secundario" tamanho="compacto">
            <FormularioAcao acao={editarCliente} ocultos={{ id: c.id }} textoBotao="Salvar cliente"><CamposCliente cliente={c} /></FormularioAcao>
          </Dialogo>
          <Dialogo titulo={`Novo pedido de ${c.nome}`} botao="Novo pedido" variante="secundario" tamanho="compacto">
            <FormularioAcao acao={criarPedido} ocultos={{ clienteId: c.id }} textoBotao="Criar pedido"><CamposPedido parceiros={espaco.parceiros} /></FormularioAcao>
          </Dialogo>
          {perfil === 'nivaldo' && (
            <Dialogo titulo={`Excluir ${c.nome}?`} botao="Excluir" rotuloBotao="Excluir cliente" variante="discreto" tamanho="compacto">
              <FormularioAcao acao={excluirCliente} ocultos={{ id: c.id }} textoBotao="Excluir cliente e tudo dele" variante="perigo" irPara="/clientes"><p>Pedidos, propostas, mensagens e histórico também serão apagados. Não dá para desfazer.</p></FormularioAcao>
            </Dialogo>
          )}
        </div>
      </div>
      {pedidos.length === 0 && <EstadoVazio titulo="Nenhum pedido aberto">Crie um pedido para registrar os ambientes e as medidas.</EstadoVazio>}
      {pedidos.map((p) => <SecaoPedido key={p.id} espaco={espaco} pedido={p} agora={agora} />)}
    </section>
  );
}
