import Link from 'next/link';
import { lembrarPerdido, marcarPerda, reabrirPerdido } from '@/app/acoes/atendimento';
import { CamposPerda } from '@/componentes/crm/CamposPerda';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { Aviso } from '@/componentes/ui/Aviso';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { acharCliente } from '@/dominio/base';
import { nomesDosAmbientes } from '@/dominio/cartao';
import { diaDe, formatarData, formatarDia, somarDias } from '@/dominio/datas';
import { formatarMoeda } from '@/dominio/formato';
import { vendasPerdidas } from '@/dominio/perda';
import { ROTULO_PERDA } from '@/dominio/rotulos';
import type { Espaco, Pedido } from '@/esquemas/espaco';

/** RN-81 */
export function BotaoNaoFechou({ pedidoId, nome }: { pedidoId: string; nome: string }) {
  return (
    <Dialogo titulo={`A venda para ${nome} não fechou?`} botao="Não fechou" variante="discreto">
      <FormularioAcao acao={marcarPerda} ocultos={{ pedidoId }} textoBotao="Salvar motivo">
        <p className="text-texto-suave">O pedido sai do funil. O projeto e a conversa ficam guardados, e dá para reabrir.</p>
        <CamposPerda />
      </FormularioAcao>
    </Dialogo>
  );
}
const Reabrir = ({ pedidoId, nome }: { pedidoId: string; nome: string }) => (
  <Dialogo titulo={`Reabrir o pedido de ${nome}?`} botao="Reabrir" rotuloBotao={`Reabrir o pedido de ${nome}`} variante="secundario" tamanho="compacto">
    <FormularioAcao acao={reabrirPerdido} ocultos={{ pedidoId }} textoBotao="Reabrir pedido"><p>Ele volta para a etapa em que estava, com um contato marcado para hoje.</p></FormularioAcao>
  </Dialogo>
);

/** RN-85 */
function Lembrete({ pedidoId, nome, data, hoje }: { pedidoId: string; nome: string; data?: string; hoje: string }) {
  const amanha = somarDias(hoje, 1);
  return (
    <Dialogo titulo={`Quando voltar a falar com ${nome}?`} botao={data ? 'Mudar lembrete' : 'Lembrar em'} variante="secundario" tamanho="compacto">
      <FormularioAcao acao={lembrarPerdido} ocultos={{ pedidoId }} textoBotao="Salvar lembrete">
        <Campo rotulo="Lembrar em" name="lembrarEm" type="date" min={amanha} defaultValue={data && data >= amanha ? data : undefined} ajuda="Nesse dia, o cliente volta para a lista Para fazer hoje. Sem data, não há lembrete." />
      </FormularioAcao>
    </Dialogo>
  );
}

export function AvisoNaoFechou({ pedido: { id, perda, proximaAcao }, nome, agora }: { pedido: Pedido; nome: string; agora: Date }) {
  if (!perda) return null;
  return (
    <Aviso titulo={`Não fechou: ${ROTULO_PERDA[perda.motivo].toLowerCase()}`}>
      {perda.detalhe && <p>{perda.detalhe}</p>}
      <p className="mb-2 text-texto-suave">Registrado {formatarDia(perda.data, diaDe(agora))}{perda.valor ? `, ${formatarMoeda(perda.valor)}` : ''}</p>
      {proximaAcao && <p className="mb-2 font-semibold">{proximaAcao.data > diaDe(agora) ? `Voltar a falar em ${formatarData(proximaAcao.data)}` : 'Está na hora de voltar a falar'}</p>}
      <div className="flex flex-wrap gap-2"><Reabrir pedidoId={id} nome={nome} /><Lembrete pedidoId={id} nome={nome} data={proximaAcao?.data} hoje={diaDe(agora)} /></div>
    </Aviso>
  );
}

/** Embaixo do funil: o que saiu dele e por quê. */
export function SecaoNaoFecharam({ espaco, agora }: { espaco: Espaco; agora: Date }) {
  const lista = vendasPerdidas(espaco), hoje = diaDe(agora);
  if (!lista.length) return null;
  return (
    <section aria-labelledby="titulo-perdidas" className="mt-8">
      <h2 id="titulo-perdidas" className="text-xl font-bold">Não fecharam <span className="font-sans font-normal text-texto-suave tabular-nums">{lista.length}</span></h2>
      <ul className="mt-3 rounded-cartao border border-borda bg-superficie">
        {lista.map((p) => {
          const { nome } = acharCliente(espaco, p.clienteId);
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-borda px-5 py-3 last:border-0">
              <span className="min-w-0 basis-44"><Link href={`/clientes/${p.clienteId}`} className="block truncate font-semibold hover:underline">{nome}</Link><span className="block truncate text-texto-suave">{nomesDosAmbientes(p)}, {formatarDia(p.perda.data, hoje)}</span></span>
              <span className="min-w-52 flex-1"><span className="block font-semibold">{ROTULO_PERDA[p.perda.motivo]}</span>{p.perda.detalhe && <span className="block text-texto-suave">{p.perda.detalhe}</span>}{p.proximaAcao && <span className="block text-texto-suave">Voltar a falar em {formatarData(p.proximaAcao.data)}</span>}</span>
              {p.perda.valor !== undefined && <span className="font-semibold tabular-nums">{formatarMoeda(p.perda.valor)}</span>}
              <Reabrir pedidoId={p.id} nome={nome} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
