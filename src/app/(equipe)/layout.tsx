import type { ReactNode } from 'react';
import { filaDeAtendimento } from '@/dominio/conversa';
import { linhasDoEstoque } from '@/dominio/estoque';
import { SecaoMenu } from '@/secoes/SecaoMenu';
import { carregar } from '@/servidor/espaco';

export default async function LayoutEquipe({ children }: { children: ReactNode }) {
  const { perfil, espaco } = await carregar();
  const avisos = {
    '/atendimento': { quantos: filaDeAtendimento(espaco).filter((f) => f.esperaDesde).length, oque: 'esperando resposta' },
    '/materiais': { quantos: linhasDoEstoque(espaco).filter((l) => l.situacao === 'falta').length, oque: 'faltando comprar' },
  };
  return (
    <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <SecaoMenu perfil={perfil} loja={espaco.loja.nome} avisos={avisos} />
      <div className="min-w-0 pb-16 lg:pb-0">{children}</div>
    </div>
  );
}
