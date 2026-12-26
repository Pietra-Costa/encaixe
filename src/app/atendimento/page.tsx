import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Aviso } from '@/componentes/ui/Aviso';
import { BotaoLink } from '@/componentes/ui/Botao';
import { PERFIS } from '@/dominio/perfil';
import { SecaoCabecalho } from '@/secoes/SecaoCabecalho';
import { lerPerfil } from '@/servidor/sessao';

export const metadata: Metadata = { title: 'Atendimento' };

export default async function PaginaAtendimento() {
  const perfil = await lerPerfil();
  if (!perfil) redirect('/');
  return (
    <>
      <SecaoCabecalho perfil={perfil} />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <h1 className="text-4xl font-bold">Olá, {PERFIS[perfil].nome}.</h1>
        <Aviso titulo="Projeto em construção" className="mt-6">As conversas dos clientes entram aqui na próxima etapa.</Aviso>
        <BotaoLink href="/componentes" variante="secundario" className="mt-6">Ver os componentes prontos</BotaoLink>
      </main>
    </>
  );
}
