import { concluirAcao, moverPedido } from '@/app/acoes/atendimento';
import { avancarEntrega, concluirPosVenda } from '@/app/acoes/proposta';
import { editarPedido, excluirAmbiente, excluirPedido, salvarAmbiente } from '@/app/acoes/clientes';
import { CamposAmbiente } from '@/componentes/crm/CamposAmbiente';
import { CamposPedido } from '@/componentes/crm/CamposPedido';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { PainelMover } from '@/componentes/crm/PainelMover';
import { BarraEtapas } from '@/componentes/crm/BarraEtapas';
import { PassosEntrega } from '@/componentes/crm/PassosEntrega';
import { Quadro } from '@/componentes/crm/Quadro';
import { SeloProposta } from '@/componentes/crm/Selos';
import { VisorAmbientes } from '@/componentes/movel/VisorAmbientes';
import { BotaoLink } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { Selo } from '@/componentes/ui/Selo';
import { diaDe, formatarData, formatarDia, somarDias } from '@/dominio/datas';
import { formatarMedida, formatarMoeda } from '@/dominio/formato';
import { proximoPasso } from '@/dominio/funil';
import { medidasSemConferir, proximaEntrega } from '@/dominio/entrega';
import { nomeDoAcabamento } from '@/dominio/materiais';
import { passoPrincipal } from '@/dominio/painel';
import { semOriginal } from '@/dominio/projeto';
import { ambientesComProjeto, situacaoProposta, ultimaProposta, valorDoPedido } from '@/dominio/proposta';
import { ROTULO_AMBIENTE, ROTULO_ENTREGA, ROTULO_ETAPA, ROTULO_IMOVEL, ROTULO_SITUACAO_IMOVEL } from '@/dominio/rotulos';
import type { Ambiente, Espaco, Pedido } from '@/esquemas/espaco';

const ORIGEM = { loja: 'conferida', cliente: 'a conferir', provisoria: 'provisória' } as const;
const MEDIDAS = [['largura', 'Largura'], ['altura', 'Altura'], ['profundidade', 'Profundidade']] as const;

function ItemAmbiente({ pedidoId, ambiente: a }: { pedidoId: string; ambiente: Ambiente }) {
  const nome = ROTULO_AMBIENTE[a.tipo];
  return (
    <li className="border-t border-borda py-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="pt-1.5 font-semibold">{nome}{a.projeto && <span className="block font-normal text-texto-suave">{nomeDoAcabamento(a.projeto)}, {a.projeto.modulos.length} módulos</span>}</h4>
        <div className="flex flex-wrap justify-end">
          <BotaoLink href={`/pedidos/${pedidoId}/projeto?ambiente=${a.id}`} variante="secundario" tamanho="compacto">{a.projeto ? 'Abrir projeto' : 'Montar projeto'}</BotaoLink>
          <Dialogo titulo={`Editar ${nome.toLowerCase()}`} botao="Medidas" rotuloBotao={`Editar medidas: ${nome.toLowerCase()}`} variante="discreto" tamanho="compacto">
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

/** RN-47 a RN-51 */
function DepoisDaVenda({ p, hoje }: { p: Pedido; hoje: string }) {
  const destino = proximaEntrega(p), faltas = destino === 'producao' ? medidasSemConferir(p) : [];
  if (!p.entrega) return null;
  return (
    <div className="border-t border-borda p-5">
      <h4 className="mb-3 font-titulo text-lg font-bold">Depois da venda</h4>
      <PassosEntrega entrega={p.entrega} />
      {faltas.length > 0 && <p className="mt-3 text-alerta">Antes da produção: {faltas.join('. ')}.</p>}
      {destino && faltas.length === 0 && (
        <Dialogo titulo={destino === 'concluido' ? 'Concluir a montagem?' : `Passar para ${ROTULO_ENTREGA[destino].toLowerCase()}`} botao={destino === 'concluido' ? 'Concluir montagem' : `Passar para ${ROTULO_ENTREGA[destino].toLowerCase()}`} tamanho="compacto" className="mt-4">
          <FormularioAcao acao={avancarEntrega} ocultos={{ pedidoId: p.id }} textoBotao="Confirmar">
            {destino === 'entrega' || destino === 'montagem'
              ? <Campo rotulo={`Data da ${ROTULO_ENTREGA[destino].toLowerCase()}`} name="data" type="date" required min={hoje} defaultValue={somarDias(hoje, 7)} />
              : <p>{destino === 'concluido' ? 'Daqui a 7 dias eu lembro você de perguntar se ficou tudo certo.' : 'As medidas estão conferidas. A produção pode começar.'}</p>}
          </FormularioAcao>
        </Dialogo>
      )}
    </div>
  );
}

function ProximaAcao({ p, hoje }: { p: Pedido; hoje: string }) {
  if (!p.proximaAcao) return null;
  const { texto, data } = p.proximaAcao;
  return (
    <div>
      <h4 className="text-texto-suave">Próxima ação</h4>
      <p className="font-semibold">{texto}, {formatarDia(data, hoje)} {data < hoje && <Selo tom="falta">Atrasada</Selo>}</p>
      {p.etapa === 'fechado' ? (
        <Dialogo titulo="Concluir a pós-venda?" botao="Concluir" rotuloBotao="Concluir a próxima ação" variante="secundario" tamanho="compacto" className="mt-2"><FormularioAcao acao={concluirPosVenda} ocultos={{ pedidoId: p.id }} textoBotao="Concluir"><p>{texto}</p></FormularioAcao></Dialogo>
      ) : (
        <Dialogo titulo="Concluir e marcar a próxima" botao="Concluir" rotuloBotao="Concluir a próxima ação" variante="secundario" tamanho="compacto" className="mt-2">
          <FormularioAcao acao={concluirAcao} ocultos={{ pedidoId: p.id }} textoBotao="Concluir e salvar a próxima">
            <p>Concluindo: <strong>{texto}</strong></p>
            <Campo rotulo="O que vem depois?" name="texto" required maxLength={200} placeholder="Ligar para combinar a medição" />
            <Campo rotulo="Quando?" name="data" type="date" required min={hoje} defaultValue={somarDias(hoje, 1)} />
          </FormularioAcao>
        </Dialogo>
      )}
    </div>
  );
}

/** O essencial do pedido: imagem, valor, onde está e o que fazer agora. */
function Resumo({ espaco, p, agora }: { espaco: Espaco; p: Pedido; agora: Date }) {
  const hoje = diaDe(agora), passo = proximoPasso(espaco, p), valor = valorDoPedido(espaco, p), principal = passoPrincipal(espaco, p), prontos = ambientesComProjeto(p);
  return (
    <div className="grid content-start gap-4 p-5">
      <BarraEtapas etapa={p.etapa} />
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p><span className="block text-texto-suave">{ultimaProposta(espaco, p.id) ? 'Proposta' : 'Projeto'}</span><span className="font-titulo text-3xl leading-tight font-bold tabular-nums">{valor === undefined ? 'Sem valor ainda' : formatarMoeda(valor)}</span></p>
        <SeloProposta situacao={situacaoProposta(espaco, p, agora)} />
      </div>
      {p.valorPretendido !== undefined && <p className="-mt-2 text-texto-suave tabular-nums">Quer gastar {formatarMoeda(p.valorPretendido)}</p>}
      {passo && passo.faltas.length > 0 && p.etapa !== 'fechado' && <p><span className="text-texto-suave">Para ir a {ROTULO_ETAPA[passo.etapa]}:</span> {passo.faltas.join('. ')}</p>}
      <div className="flex flex-wrap gap-2">
        <BotaoLink href={principal.href}>{principal.texto}</BotaoLink>
        {prontos[0] && <BotaoLink href={`/pedidos/${p.id}/projeto?ambiente=${prontos[0].id}`} variante="secundario">Abrir projeto</BotaoLink>}
      </div>
      <ProximaAcao p={p} hoje={hoje} />
    </div>
  );
}

const visiveis = (p: Pedido) => ambientesComProjeto(p).map((a) => ({ id: a.id, nome: ROTULO_AMBIENTE[a.tipo], largura: a.largura.valor, desenho: semOriginal(a.projeto) }));

/** Ao lado da conversa: só o que ajuda a responder. */
export function SecaoPedidoResumido({ espaco, pedido, agora }: { espaco: Espaco; pedido: Pedido; agora: Date }) {
  const movel = visiveis(pedido)[0];
  return <section aria-label="Pedido" className="overflow-hidden rounded-cartao border border-borda bg-superficie"><Quadro movel={movel} vazio="O projeto aparece aqui" className="h-40" /><Resumo espaco={espaco} p={pedido} agora={agora} /></section>;
}

export function SecaoPedido({ espaco, pedido: p, agora, com3d }: { espaco: Espaco; pedido: Pedido; agora: Date; com3d: boolean }) {
  const ambientes = visiveis(p), parceiro = espaco.parceiros.find((x) => x.id === p.parceiroId);
  const indicacoes = espaco.pedidos.filter((x) => x.parceiroId && x.parceiroId === p.parceiroId).length;
  const detalhes: [string, string | undefined][] = [
    ['Imóvel', [p.imovel && ROTULO_IMOVEL[p.imovel], p.situacao && ROTULO_SITUACAO_IMOVEL[p.situacao].toLowerCase()].filter(Boolean).join(', ')],
    ['Para quando', p.prazo && formatarData(p.prazo)], ['Decide junto', p.quemDecide],
    ['Indicado por', parceiro && `${parceiro.nome} (${indicacoes} ${indicacoes === 1 ? 'pedido' : 'pedidos'})`],
  ];
  return (
    <section aria-label={`Pedido em ${ROTULO_ETAPA[p.etapa]}`} className="overflow-hidden rounded-cartao border border-borda bg-superficie">
      <div className="lg:grid lg:grid-cols-[1.55fr_1fr]">
        {com3d && ambientes.length ? <VisorAmbientes ambientes={ambientes} className="min-h-80 lg:min-h-[26rem]" /> : <Quadro movel={ambientes[0]} vazio="O projeto em 3D aparece aqui assim que for montado" className="h-56 lg:h-full lg:min-h-64" />}
        <Resumo espaco={espaco} p={p} agora={agora} />
      </div>
      <DepoisDaVenda p={p} hoje={diaDe(agora)} />
      <div className="grid gap-x-10 border-t border-borda p-5 lg:grid-cols-[1.55fr_1fr]">
        <div>
          <h4 className="font-titulo text-lg font-bold">Ambientes e medidas</h4>
          <ul className="mt-2">{p.ambientes.map((a) => <ItemAmbiente key={a.id} pedidoId={p.id} ambiente={a} />)}</ul>
          <Dialogo titulo="Adicionar ambiente" botao="Adicionar ambiente" variante="secundario" tamanho="compacto" className="mt-1">
            <FormularioAcao acao={salvarAmbiente} ocultos={{ pedidoId: p.id }} textoBotao="Adicionar ambiente"><CamposAmbiente /></FormularioAcao>
          </Dialogo>
        </div>
        <div className="mt-5 lg:mt-0">
          <h4 className="font-titulo text-lg font-bold">Pedido</h4>
          <dl className="mt-2">{detalhes.filter(([, v]) => v).map(([r, v]) => <div key={r} className="flex justify-between gap-3"><dt className="text-texto-suave">{r}</dt><dd className="text-right">{v}</dd></div>)}</dl>
          <div className="mt-3 flex flex-wrap gap-1">
            <Dialogo titulo="Mover para qual etapa?" botao="Mover de etapa" variante="secundario" tamanho="compacto"><PainelMover acao={moverPedido} pedidoId={p.id} clienteId={p.clienteId} etapa={p.etapa} /></Dialogo>
            <Dialogo titulo="Editar pedido" botao="Editar pedido" variante="secundario" tamanho="compacto"><FormularioAcao acao={editarPedido} ocultos={{ id: p.id }} textoBotao="Salvar pedido"><CamposPedido pedido={p} parceiros={espaco.parceiros} /></FormularioAcao></Dialogo>
            <Dialogo titulo="Excluir este pedido?" botao="Excluir" rotuloBotao="Excluir pedido" variante="discreto" tamanho="compacto"><FormularioAcao acao={excluirPedido} ocultos={{ id: p.id }} textoBotao="Excluir pedido" variante="perigo"><p>Os ambientes e as propostas dele também serão apagados. As mensagens continuam na conversa.</p></FormularioAcao></Dialogo>
          </div>
        </div>
      </div>
    </section>
  );
}
