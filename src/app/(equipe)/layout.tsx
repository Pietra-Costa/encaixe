import type { ReactNode } from 'react';
import { filaDeAtendimento } from '@/dominio/conversa';
import { SecaoMenu } from '@/secoes/SecaoMenu';
import { carregar } from '@/servidor/espaco';

export default async function LayoutEquipe({ children }: { children: ReactNode }) {
  const { perfil, espaco } = await carregar();
  return (
    <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <SecaoMenu perfil={perfil} loja={espaco.loja.nome} esperando={filaDeAtendimento(espaco).filter((f) => f.esperaDesde).length} />
      <div className="min-w-0 pb-16 lg:pb-0">{children}</div>
    </div>
  );
}
