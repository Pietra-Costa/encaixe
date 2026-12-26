import type { Metadata } from 'next';
import { PreviaMarca, SecaoLoja } from '@/secoes/SecaoLoja';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Minha loja' };

export default async function PaginaLoja() {
  const { espaco: { loja }, perfil } = await carregar();
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Minha loja</h1>
      {/* Custo e margem nem saem do servidor quando quem está usando é a Rute. */}
      {perfil === 'nivaldo'
        ? <><p className="mt-1 mb-6 text-texto-suave">Marca, preços e limites. Tudo vale na próxima proposta.</p><SecaoLoja loja={loja} /></>
        : <><p className="mt-1 mb-6 max-w-prose text-texto-suave">É assim que a loja aparece nas propostas. Preços e regras só o Nivaldo muda: para testar, troque de perfil no menu.</p><div className="max-w-lg"><PreviaMarca marca={{ nome: loja.nome, corPrincipal: loja.corPrincipal, corApoio: loja.corApoio }} contato={loja.contato} texto={loja.textoProposta} /></div></>}
    </main>
  );
}
