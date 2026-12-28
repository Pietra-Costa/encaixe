import { decidirDesconto } from '@/app/acoes/proposta';
import { DecisaoDesconto } from '@/componentes/crm/DecisaoDesconto';
import { acharPedido, acharCliente } from '@/dominio/base';
import { formatarMoeda, formatarPercentual } from '@/dominio/formato';
import { totalDaProposta, ultimaProposta } from '@/dominio/proposta';
import type { Espaco } from '@/esquemas/espaco';

/** RN-22: só o Nivaldo vê e decide. */
export function SecaoDescontos({ espaco }: { espaco: Espaco }) {
  const lista = espaco.propostas.filter((x) => x.autorizacao === 'aguardando' && ultimaProposta(espaco, x.pedidoId) === x && !acharPedido(espaco, x.pedidoId).perda);
  if (!lista.length) return null;
  return (
    <section aria-labelledby="titulo-descontos" className="rounded-cartao border-2 border-inverso bg-superficie p-5">
      <h2 id="titulo-descontos" className="text-xl font-bold">Descontos esperando você</h2>
      <ul>
        {lista.map((x) => (
          <li key={x.id} className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-3">
            <p><span className="font-semibold">{acharCliente(espaco, acharPedido(espaco, x.pedidoId).clienteId).nome}</span>: {formatarPercentual(-x.ajuste)} de desconto, total de {formatarMoeda(totalDaProposta(espaco, x))}<span className="block text-texto-suave">{x.motivo}</span></p>
            <DecisaoDesconto acao={decidirDesconto} pedidoId={x.pedidoId} />
          </li>
        ))}
      </ul>
    </section>
  );
}
