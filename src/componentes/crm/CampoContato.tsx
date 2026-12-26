'use client';

import { useLayoutEffect, useRef, useState, type ChangeEvent, type ComponentProps } from 'react';
import { Campo } from '@/componentes/ui/Campo';
import { erroDoEmail, erroDoTelefone, mascararTelefone, normalizarEmail } from '@/dominio/contato';

const TIPOS = {
  telefone: { mascarar: mascararTelefone, conferir: erroDoTelefone, conta: /\d/g, atributos: { type: 'tel', inputMode: 'tel', placeholder: '(11) 90000-0000' } },
  email: { mascarar: normalizarEmail, conferir: erroDoEmail, conta: /\S/g, atributos: { type: 'text', inputMode: 'email', placeholder: 'ana@email.com', autoCapitalize: 'none', spellCheck: false } },
} as const;
type Props = Omit<ComponentProps<typeof Campo>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'erro'> & { tipo: keyof typeof TIPOS; valorInicial?: string };

/** Formata enquanto a pessoa digita e só aponta erro depois que ela sai do campo. */
export function CampoContato({ tipo, valorInicial = '', ...resto }: Props) {
  const { mascarar, conferir, conta, atributos } = TIPOS[tipo];
  const [valor, setValor] = useState(() => mascarar(valorInicial)), [saiu, setSaiu] = useState(false);
  const cursor = useRef<{ campo: HTMLInputElement; antes: number } | null>(null);

  function digitar({ target: campo }: ChangeEvent<HTMLInputElement>) {
    const ate = campo.selectionStart ?? campo.value.length;
    // No fim do texto o navegador já acerta. No meio, guarda quantos caracteres ficaram antes do cursor.
    cursor.current = ate < campo.value.length ? { campo, antes: campo.value.slice(0, ate).match(conta)?.length ?? 0 } : null;
    setValor(mascarar(campo.value));
  }
  useLayoutEffect(() => {
    if (!cursor.current) return;
    const { campo, antes } = cursor.current;
    let i = 0;
    for (let n = 0; n < antes && i < valor.length; i++) if (valor[i]!.match(conta)) n++;
    campo.setSelectionRange(i, i);
    cursor.current = null;
  }, [valor, conta]);

  return <Campo {...atributos} autoComplete="off" {...resto} value={valor} onChange={digitar} onBlur={() => setSaiu(true)} erro={saiu ? conferir(valor) : undefined} />;
}
