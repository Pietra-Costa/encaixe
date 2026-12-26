import type { Metadata } from 'next';
import { filaDeAtendimento } from '@/dominio/conversa';
import { saudacao } from '@/dominio/datas';
import { numerosDoFunil } from '@/dominio/numeros';
import { PERFIS } from '@/dominio/perfil';
import { SecaoCaminho, SecaoHoje, SecaoNumeros, SecaoProjetos } from '@/secoes/SecaoPainel';
import { SecaoDescontos } from '@/secoes/SecaoDescontos';
import { SecaoGraficos } from '@/secoes/SecaoGraficos';
import { SecaoSugestao } from '@/secoes/SecaoSugestao';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Painel' };

export default async function PaginaPainel() {
  const { espaco, perfil, agora } = await carregar();
  const esperando = filaDeAtendimento(espaco).filter((f) => f.esperaDesde).length, { atrasadas } = numerosDoFunil(espaco, agora);
  const resumo = !esperando && !atrasadas ? 'Tudo em dia por aqui.' : [esperando && `${esperando} ${esperando === 1 ? 'pessoa espera' : 'pessoas esperam'} resposta`, atrasadas && `${atrasadas} ${atrasadas === 1 ? 'ação está atrasada' : 'ações estão atrasadas'}`].filter(Boolean).join(' e ') + '.';
  return (
    <main className="mx-auto grid max-w-7xl gap-7 px-4 py-6 sm:px-8 sm:py-8">
      <div><h1 className="text-3xl font-bold sm:text-4xl">{saudacao(agora)}, {PERFIS[perfil].nome}.</h1><p className="mt-1 text-lg text-texto-suave">{resumo}</p></div>
      {perfil === 'nivaldo' && <SecaoDescontos espaco={espaco} />}
      <SecaoSugestao espaco={espaco} agora={agora} />
      <SecaoNumeros espaco={espaco} agora={agora} />
      <SecaoCaminho espaco={espaco} />
      <SecaoGraficos espaco={espaco} agora={agora} />
      <div className="grid gap-7 xl:grid-cols-[1fr_1.35fr]"><SecaoHoje espaco={espaco} agora={agora} /><SecaoProjetos espaco={espaco} agora={agora} /></div>
    </main>
  );
}
