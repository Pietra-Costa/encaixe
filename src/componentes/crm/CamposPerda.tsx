'use client';

import { useState } from 'react';
import { Campo } from '@/componentes/ui/Campo';
import { Selecao } from '@/componentes/ui/Selecao';
import { diaDe, somarDias } from '@/dominio/datas';
import { ROTULO_PERDA } from '@/dominio/rotulos';

export function CamposPerda() {
  const [motivo, setMotivo] = useState(''), [amanha] = useState(() => somarDias(diaDe(new Date()), 1));
  return (
    <>
      <Selecao rotulo="Por que não fechou?" name="motivo" required vazio="Escolha o motivo" opcoes={ROTULO_PERDA} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      <Campo rotulo="O que aconteceu" name="detalhe" required={motivo === 'outro'} maxLength={300} ajuda="Ajuda a loja a não perder a próxima." placeholder={motivo === 'adiou' ? 'A obra só termina em maio' : 'Demoramos dois dias para responder'} />
      {motivo === 'adiou' && <Campo rotulo="Lembrar em" name="lembrarEm" type="date" min={amanha} ajuda="Nesse dia, o cliente volta para a lista Para fazer hoje." />}
    </>
  );
}
