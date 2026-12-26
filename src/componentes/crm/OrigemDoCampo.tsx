import type { Origem } from '@/dominio/origem';
import { ROTULO_CANAL } from '@/dominio/rotulos';

/** A frase do cliente que sustenta o campo, com aviso quando é estimativa ou quando ele mudou de ideia. */
export function OrigemDoCampo({ origem: { canal, trecho, incerta, antes } }: { origem: Origem }) {
  return (
    <>
      {ROTULO_CANAL[canal]}: “{trecho}”
      {incerta && <strong className="block font-semibold text-texto">É uma estimativa. Vale confirmar.</strong>}
      {antes.length > 0 && <strong className="block font-semibold text-alerta">Antes disse {antes.map((t) => `“${t}”`).join(' e ')}.</strong>}
    </>
  );
}
