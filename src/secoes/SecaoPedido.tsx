import { concluirAcao, moverPedido } from '@/app/acoes/atendimento';
import { editarPedido, excluirAmbiente, excluirPedido, salvarAmbiente } from '@/app/acoes/clientes';
import { CamposAmbiente } from '@/componentes/crm/CamposAmbiente';
import { CamposPedido } from '@/componentes/crm/CamposPedido';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { PainelMover } from '@/componentes/crm/PainelMover';
import { SeloProposta } from '@/componentes/crm/Selos';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { Selo } from '@/componentes/ui/Selo';
import { diaDe, formatarDia, somarDias } from '@/dominio/datas';
import { formatarMedida, formatarMoeda } from '@/dominio/formato';
import { proximoPasso } from '@/dominio/funil';
import { situacaoProposta, ultimaProposta } from '@/dominio/proposta';
import { ROTULO_AMBIENTE, ROTULO_ETAPA, ROTULO_IMOVEL, ROTULO_SITUACAO_IMOVEL } from '@/dominio/rotulos';
import type { Ambiente, Espaco, Pedido } from '@/esquemas/espaco';

const ORIGEM = { loja: 'conferida', cliente: 'a conferir', provisoria: 'provisória' } as const;
const MEDIDAS = [['largura', 'Largura'], ['altura', 'Altura'], ['profundidade', 'Profundidade']] as const;

function ItemAmbiente({ pedidoId, ambiente: a }: { pedidoId: string; ambiente: Ambiente }) {
  const nome = ROTULO_AMBIENTE[a.tipo];
  return (
    <li className="border-t border-borda py-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="pt-1.5 font-semibold">{nome}</h4>
        <div className="flex">
          <Dialogo titulo={`Editar ${nome.toLowerCase()}`} botao="Editar" rotuloBotao={`Editar ${nome.toLowerCase()}`} variante="discreto" tamanho="compacto">
            <FormularioAcao acao={salvarAmbiente} ocultos={{ pedidoId, id: a.id }} textoBotao="Salvar ambiente"><CamposAmbiente ambiente={a} /></FormularioAcao>
          </Dialogo>
          <Dialogo titulo={`Excluir ${nome.toLowerCase()}?`} botao="Excluir" rotuloBotao={`Excluir ${nome.toLowerCase()}`} variante="discreto" tamanho="compacto">
            <FormularioAcao acao={excluirAmbiente} ocultos={{ pedidoId, id: a.id }} textoBotao="Excluir ambiente" variante="perigo"><p>As medidas e observações deste ambiente serão apagadas.</p></FormularioAcao>
          </Dialogo>
        </div>
      </div>
      <dl className="tabular-nums">
        {MEDIDAS.map(([id, rotulo]) => {
          const m = a[id];
          if (!m && id === 'profundidade') return null;
          return (
            <div key={id} className="flex justify-between gap-3">
              <dt className="text-texto-suave">{rotulo}</dt>
              <dd className={m ? '' : 'font-semibold text-alerta'}>{m ? <>{formatarMedida(m.valor)} <span className="text-sm text-texto-suave">({ORIGEM[m.origem]})</span></> : 'falta'}</dd>
            </div>
          );
        })}
      </dl>
      {a.estilo && <p className="mt-1">{a.estilo}</p>}
      {a.naoPodeFaltar.length > 0 && <p className="mt-1"><span className="text-texto-suave">Não pode faltar:</span> {a.naoPodeFaltar.join(', ')}</p>}
      {a.observacoes && <p className="mt-1 text-texto-suave">{a.observacoes}</p>}
    </li>
  );
}

export function SecaoPedido({ espaco, pedido: p, agora }: { espaco: Espaco; pedido: Pedido; agora: Date }) {
  const hoje = diaDe(agora), passo = proximoPasso(espaco, p), total = ultimaProposta(espaco, p.id)?.total;
  const parceiro = espaco.parceiros.find((x) => x.id === p.parceiroId);
  const indicacoes = espaco.pedidos.filter((x) => x.parceiroId && x.parceiroId === p.parceiroId).length;
  const atrasada = p.proximaAcao !== undefined && p.proximaAcao.data < hoje;
  const detalhes: [string, string | undefined][] = [
    ['Proposta', total === undefined ? undefined : formatarMoeda(total)],
    ['Quer gastar', p.valorPretendido === undefined ? undefined : formatarMoeda(p.valorPretendido)],
    ['Imóvel', [p.imovel && ROTULO_IMOVEL[p.imovel], p.situacao && ROTULO_SITUACAO_IMOVEL[p.situacao].toLowerCase()].filter(Boolean).join(', ')],
    ['Para quando', p.prazo && p.prazo.split('-').reverse().join('/')],
    ['Decide junto', p.quemDecide],
    ['Indicado por', parceiro && `${parceiro.nome} (${indicacoes} ${indicacoes === 1 ? 'pedido' : 'pedidos'})`],
  ];
  return (
    <section aria-label={`Pedido em ${ROTULO_ETAPA[p.etapa]}`} className="rounded-cartao border border-borda bg-superficie p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-auto text-lg font-bold">{ROTULO_ETAPA[p.etapa]}</h3>
        <SeloProposta situacao={situacaoProposta(espaco, p, agora)} />
      </div>
      {passo && (passo.faltas.length > 0
        ? <p className="mt-2 text-texto-suave">Para ir a {ROTULO_ETAPA[passo.etapa]}: <span className="text-alerta">{passo.faltas.join('. ')}</span></p>
        : <p className="mt-2 text-completo">Pronto para ir a {ROTULO_ETAPA[passo.etapa]}.</p>)}
      <div className="mt-3 flex flex-wrap gap-2">
        <Dialogo titulo="Mover para qual etapa?" botao="Mover" variante="secundario" tamanho="compacto"><PainelMover acao={moverPedido} pedidoId={p.id} clienteId={p.clienteId} etapa={p.etapa} /></Dialogo>
        <Dialogo titulo="Editar pedido" botao="Editar pedido" variante="secundario" tamanho="compacto">
          <FormularioAcao acao={editarPedido} ocultos={{ id: p.id }} textoBotao="Salvar pedido"><CamposPedido pedido={p} parceiros={espaco.parceiros} /></FormularioAcao>
        </Dialogo>
        <Dialogo titulo="Excluir este pedido?" botao="Excluir" rotuloBotao="Excluir pedido" variante="discreto" tamanho="compacto">
          <FormularioAcao acao={excluirPedido} ocultos={{ id: p.id }} textoBotao="Excluir pedido" variante="perigo"><p>Os ambientes e as propostas dele também serão apagados. As mensagens continuam na conversa.</p></FormularioAcao>
        </Dialogo>
      </div>

      {p.proximaAcao && (
        <div className="mt-4 border-t border-borda pt-3">
          <h4 className="font-semibold">Próxima ação</h4>
          <p className="mt-0.5">{p.proximaAcao.texto}, {formatarDia(p.proximaAcao.data, hoje)} {atrasada && <Selo tom="falta">Atrasada</Selo>}</p>
          <Dialogo titulo="Concluir e marcar a próxima" botao="Concluir" rotuloBotao="Concluir a próxima ação" variante="secundario" tamanho="compacto" className="mt-2">
            <FormularioAcao acao={concluirAcao} ocultos={{ pedidoId: p.id }} textoBotao="Concluir e salvar a próxima">
              <p>Concluindo: <strong>{p.proximaAcao.texto}</strong></p>
              <Campo rotulo="O que vem depois?" name="texto" required maxLength={200} placeholder="Ligar para combinar a medição" />
              <Campo rotulo="Quando?" name="data" type="date" required min={hoje} defaultValue={somarDias(hoje, 1)} />
            </FormularioAcao>
          </Dialogo>
        </div>
      )}

      <dl className="mt-4 border-t border-borda pt-3 tabular-nums empty:hidden">
        {detalhes.filter(([, v]) => v).map(([r, v]) => <div key={r} className="flex justify-between gap-3"><dt className="text-texto-suave">{r}</dt><dd className="text-right">{v}</dd></div>)}
      </dl>

      <div className="mt-4">
        <ul>{p.ambientes.map((a) => <ItemAmbiente key={a.id} pedidoId={p.id} ambiente={a} />)}</ul>
        <Dialogo titulo="Adicionar ambiente" botao="Adicionar ambiente" variante="secundario" tamanho="compacto" className="mt-1">
          <FormularioAcao acao={salvarAmbiente} ocultos={{ pedidoId: p.id }} textoBotao="Adicionar ambiente"><CamposAmbiente /></FormularioAcao>
        </Dialogo>
      </div>
    </section>
  );
}
