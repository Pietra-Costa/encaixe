import { cva } from 'class-variance-authority';
import Link from 'next/link';
import { Selo } from '@/componentes/ui/Selo';
import { acharCliente } from '@/dominio/base';
import { filaDeAtendimento } from '@/dominio/conversa';
import { diaDe, formatarDia, formatarEspera } from '@/dominio/datas';
import { sugestaoDeMontagem } from '@/dominio/painel';
import { ROTULO_CANAL } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

const estiloItem = cva('block border-b border-borda border-l-4 px-4 py-3', {
  variants: { aberto: { true: 'border-l-marca bg-superficie-suave', false: 'border-l-transparent hover:bg-superficie-suave' } },
});

/** RN-64 */
export function SecaoFila({ espaco, agora, abertoId, className = '' }: { espaco: Espaco; agora: Date; abertoId?: string; className?: string }) {
  const sugerido = sugestaoDeMontagem(espaco, agora)?.cliente.id, fila = filaDeAtendimento(espaco), esperando = fila.filter((f) => f.esperaDesde).length;
  return (
    <section aria-labelledby="titulo-fila" className={`flex-col bg-superficie ${className}`}>
      <div className="border-b border-borda px-5 py-4">
        <h1 id="titulo-fila" className="text-2xl font-bold">Atendimento</h1>
        <p className="text-texto-suave">{esperando === 0 ? 'Ninguém esperando resposta' : `${esperando} ${esperando === 1 ? 'pessoa espera' : 'pessoas esperam'} resposta`}</p>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {fila.map(({ clienteId, ultima, esperaDesde }) => (
          <li key={clienteId}>
            <Link href={`/atendimento?cliente=${clienteId}`} aria-current={abertoId === clienteId ? 'true' : undefined} className={estiloItem({ aberto: abertoId === clienteId })}>
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate font-semibold">{acharCliente(espaco, clienteId).nome}</span>
                <span className={`shrink-0 text-sm ${esperaDesde ? 'font-semibold text-alerta' : 'text-texto-suave'}`}>
                  {esperaDesde ? `espera há ${formatarEspera(esperaDesde, agora)}` : ultima && formatarDia(diaDe(new Date(ultima.data)), diaDe(agora))}
                </span>
              </span>
              <span className="mt-0.5 line-clamp-1 text-texto-suave">{ultima ? `${ROTULO_CANAL[ultima.canal]}: ${ultima.texto}` : 'Ainda sem mensagens'}</span>
              {clienteId === sugerido && <Selo tom="destaque" className="mt-1.5">Pronto para montar</Selo>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
