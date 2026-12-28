import type { Metadata } from 'next';
import { BotaoLink } from '@/componentes/ui/Botao';
import { SecaoComprar, SecaoCompras, SecaoEstoque, SecaoFornecedores } from '@/secoes/SecaoMateriais';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Materiais' };

export default async function PaginaMateriais({ searchParams }: PageProps<'/materiais'>) {
  const { espaco, perfil, agora } = await carregar(), fornecedores = (await searchParams).aba === 'fornecedores';
  return (
    <main className="mx-auto grid grid-cols-1 max-w-7xl gap-7 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold sm:text-3xl">Materiais</h1><p className="mt-1 max-w-prose text-texto-suave">Cada projeto vendido reserva o que vai gastar. Aqui você vê o que falta e pede.</p></div>
        <nav aria-label="Materiais" className="flex gap-1.5"><BotaoLink href="/materiais" tamanho="compacto" variante={fornecedores ? 'discreto' : 'escolhido'} aria-current={fornecedores ? undefined : 'page'}>Estoque</BotaoLink><BotaoLink href="/materiais?aba=fornecedores" tamanho="compacto" variante={fornecedores ? 'escolhido' : 'discreto'} aria-current={fornecedores ? 'page' : undefined}>Fornecedores</BotaoLink></nav>
      </div>
      {fornecedores ? <SecaoFornecedores espaco={espaco} /> : <><SecaoComprar espaco={espaco} perfil={perfil} /><SecaoCompras espaco={espaco} agora={agora} /><SecaoEstoque espaco={espaco} /></>}
    </main>
  );
}
