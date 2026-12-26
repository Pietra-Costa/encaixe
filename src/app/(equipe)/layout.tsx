import type { ReactNode } from 'react';
import { MenuRecolhivel } from '@/componentes/crm/MenuRecolhivel';
import { filaDeAtendimento } from '@/dominio/conversa';
import { linhasDoEstoque } from '@/dominio/estoque';
import { SecaoMenu } from '@/secoes/SecaoMenu';
import { carregar } from '@/servidor/espaco';
import { menuAberto } from '@/servidor/sessao';

export default async function LayoutEquipe({ children }: { children: ReactNode }) {
  const { perfil, espaco } = await carregar();
  const avisos = {
    '/atendimento': { quantos: filaDeAtendimento(espaco).filter((f) => f.esperaDesde).length, oque: 'esperando resposta' },
    '/materiais': { quantos: linhasDoEstoque(espaco).filter((l) => l.situacao === 'falta').length, oque: 'faltando comprar' },
  };
  return (
    <MenuRecolhivel abertoNoInicio={await menuAberto()} menu={<SecaoMenu perfil={perfil} loja={espaco.loja.nome} avisos={avisos} />}>{children}</MenuRecolhivel>
  );
}
