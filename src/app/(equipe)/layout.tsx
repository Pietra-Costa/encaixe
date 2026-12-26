import type { ReactNode } from 'react';
import { SecaoCabecalho } from '@/secoes/SecaoCabecalho';
import { carregar } from '@/servidor/espaco';

export default async function LayoutEquipe({ children }: { children: ReactNode }) {
  const { perfil } = await carregar();
  return <><SecaoCabecalho perfil={perfil} />{children}</>;
}
