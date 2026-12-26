import { diaDe, formatarDia, formatarHora } from '@/dominio/datas';
import { ROTULO_AUTOR } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

/** RN-09 */
export function SecaoHistorico({ espaco, clienteId, agora }: { espaco: Espaco; clienteId: string; agora: Date }) {
  const eventos = espaco.eventos.filter((v) => v.clienteId === clienteId).sort((a, b) => b.data.localeCompare(a.data));
  return (
    <section aria-labelledby="titulo-historico">
      <h2 id="titulo-historico" className="text-xl font-bold">Histórico</h2>
      <ol className="mt-3 grid gap-3 border-l-2 border-borda pl-4">
        {eventos.map((v) => (
          <li key={v.id}>
            <p>{v.texto}</p>
            <p className="text-sm text-texto-suave">{ROTULO_AUTOR[v.autor]}, {formatarDia(diaDe(new Date(v.data)), diaDe(agora))} às {formatarHora(v.data)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
