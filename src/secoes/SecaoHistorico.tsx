import { diaDe, formatarDia, formatarHora } from '@/dominio/datas';
import { ROTULO_ANOTACAO, ROTULO_AUTOR } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';
import { BotaoAnotar } from './SecaoAnotacoes';

/** RN-09 e RN-84 */
export function SecaoHistorico({ espaco, clienteId, agora }: { espaco: Espaco; clienteId: string; agora: Date }) {
  const eventos = espaco.eventos.filter((v) => v.clienteId === clienteId).sort((a, b) => b.data.localeCompare(a.data));
  return (
    <section aria-labelledby="titulo-historico">
      <div className="flex items-center justify-between gap-2"><h2 id="titulo-historico" className="text-xl font-bold">Histórico</h2><BotaoAnotar espaco={espaco} clienteId={clienteId} agora={agora} /></div>
      <ol className="mt-3 grid gap-3 border-l-2 border-borda pl-4">
        {eventos.map((v) => (
          <li key={v.id}>
            <p className={v.tipo ? 'font-semibold break-words' : 'break-words'}>{v.texto}</p>
            <p className="text-sm text-texto-suave">{v.tipo && `${ROTULO_ANOTACAO[v.tipo]}, `}{ROTULO_AUTOR[v.autor]}, {formatarDia(diaDe(new Date(v.data)), diaDe(agora))} às {formatarHora(v.data)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
