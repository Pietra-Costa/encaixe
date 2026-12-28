import loja from '@dados/loja.json';
import type { Metadata } from 'next';
import { TrenaDaPagina } from '@/componentes/apresentacao/TrenaDaPagina';
import { conversaDaAna } from '@/dominio/apresentacao';
import type { Loja } from '@/esquemas/espaco';
import { SecaoAbertura } from '@/secoes/apresentacao/SecaoAbertura';
import { SecaoConversaVira } from '@/secoes/apresentacao/SecaoConversaVira';
import { SecaoDores } from '@/secoes/apresentacao/SecaoDores';
import { SecaoEntrar } from '@/secoes/apresentacao/SecaoEntrar';
import { SecaoFilme } from '@/secoes/apresentacao/SecaoFilme';
import { SecaoNoCelular } from '@/secoes/apresentacao/SecaoNoCelular';
import { SecaoTelas } from '@/secoes/apresentacao/SecaoTelas';
import { SecaoTopo } from '@/secoes/apresentacao/SecaoTopo';
import { lerSessao } from '@/servidor/sessao';

export const metadata: Metadata = { title: 'Conheça o CRM', description: 'Junte as conversas, saiba o que fazer hoje e transforme mensagens em projeto e proposta.', openGraph: { title: 'Conheça o Encaixe', description: 'O CRM da loja de planejados.', images: ['/previa.jpg'], locale: 'pt_BR', type: 'website' } };

export default async function PaginaConheca() {
  const { perfil } = await lerSessao();
  return (
    <>
      <SecaoTopo dentroDoCrm={perfil !== null} />
      <main className="overflow-x-clip">
        <SecaoAbertura />
        <SecaoFilme />
        <SecaoDores />
        <SecaoTelas />
        <SecaoConversaVira passos={conversaDaAna(loja as Loja)} />
        <SecaoNoCelular />
        <SecaoEntrar />
      </main>
      <TrenaDaPagina />
    </>
  );
}
