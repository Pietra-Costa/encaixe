import { NotebookPen } from 'lucide-react';
import { anotar } from '@/app/acoes/atendimento';
import { CamposAnotacao } from '@/componentes/crm/CamposAnotacao';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { anotacoesDe, podeMarcarProxima } from '@/dominio/anotacao';
import { acharCliente } from '@/dominio/base';
import { diaDe, formatarDia } from '@/dominio/datas';
import { ROTULO_ANOTACAO, ROTULO_AUTOR } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

type Props = { espaco: Espaco; clienteId: string; agora: Date };
const RECENTES = 2;

/** RN-84 */
export function BotaoAnotar({ espaco, clienteId, agora }: Props) {
  const nome = acharCliente(espaco, clienteId).nome.split(' ')[0]!;
  return (
    <Dialogo titulo={`Anotar contato com ${nome}`} botao={<><NotebookPen aria-hidden className="size-4" />Anotar</>} variante="secundario" tamanho="compacto">
      <FormularioAcao acao={anotar} ocultos={{ clienteId }} textoBotao="Salvar anotação">
        <CamposAnotacao hoje={podeMarcarProxima(espaco, clienteId) ? diaDe(agora) : undefined} />
      </FormularioAcao>
    </Dialogo>
  );
}

/** Ao lado da conversa: o que foi combinado fora dela. */
export function SecaoAnotacoes({ espaco, clienteId, agora }: Props) {
  const notas = anotacoesDe(espaco, clienteId).slice(0, RECENTES), hoje = diaDe(agora);
  return (
    <section aria-labelledby="titulo-anotacoes" className="border-t border-borda pt-4">
      <div className="flex items-center justify-between gap-2"><h3 id="titulo-anotacoes" className="font-bold">Anotações</h3><BotaoAnotar espaco={espaco} clienteId={clienteId} agora={agora} /></div>
      {notas.length > 0 ? (
        <ul className="mt-2 grid gap-3">{notas.map((v) => <li key={v.id}><p className="break-words">{v.texto}</p><p className="text-sm text-texto-suave">{ROTULO_ANOTACAO[v.tipo!]}, {ROTULO_AUTOR[v.autor]}, {formatarDia(diaDe(new Date(v.data)), hoje)}</p></li>)}</ul>
      ) : <p className="mt-1 text-texto-suave">Registre ligações, visitas e combinados.</p>}
    </section>
  );
}
