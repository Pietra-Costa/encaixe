'use client';

import { useState, type ComponentProps } from 'react';
import { Campo } from '@/componentes/ui/Campo';
import { formatarMoeda, lerMoeda } from '@/dominio/formato';

type Props = Omit<ComponentProps<typeof Campo>, 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'erro'> & { centavos?: number };

/** Aceita "15 mil" e mostra "R$ 15.000" ao sair do campo. */
export function CampoMoeda({ centavos, ...resto }: Props) {
  const [valor, setValor] = useState(centavos === undefined ? '' : formatarMoeda(centavos)), [erro, setErro] = useState<string>();
  function sair() {
    const lido = lerMoeda(valor);
    setErro(valor.trim() && lido === null ? 'Não entendi. Tente 15.000 ou 15 mil.' : undefined);
    if (lido !== null) setValor(formatarMoeda(lido));
  }
  return <Campo placeholder="15.000 ou 15 mil" {...resto} value={valor} onChange={(e) => setValor(e.target.value)} onBlur={sair} erro={erro} />;
}
