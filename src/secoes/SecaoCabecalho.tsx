import Link from 'next/link';
import { recomecarDemonstracao, trocarPerfil } from '@/app/acoes/sessao';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { Navegacao } from '@/componentes/crm/Navegacao';
import { Logo } from '@/componentes/marca/Logo';
import { Botao } from '@/componentes/ui/Botao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { PERFIS, type Perfil } from '@/dominio/perfil';

export function SecaoCabecalho({ perfil }: { perfil: Perfil }) {
  const { nome, papel } = PERFIS[perfil];
  return (
    <header className="grid h-26 shrink-0 grid-cols-[1fr_auto] grid-rows-[3.5rem_3rem] items-center border-b border-borda bg-superficie px-4 sm:h-17 sm:grid-cols-[auto_1fr_auto] sm:grid-rows-1 sm:gap-6 sm:px-6">
      <Link href="/atendimento" aria-label="Encaixe, ir para o atendimento" className="col-start-1 row-start-1 justify-self-start"><Logo /></Link>
      <Navegacao className="col-span-2 row-start-2 -mx-3 h-full sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:mx-0" />
      <Dialogo titulo={`${nome}: ${papel.toLowerCase()}`} botao={nome} rotuloBotao={`Perfil de ${nome}: opções`} variante="secundario" tamanho="compacto" className="col-start-2 row-start-1 sm:col-start-3">
        <form action={trocarPerfil}><Botao type="submit" variante="secundario">Trocar de perfil</Botao></form>
        <h3 className="mt-6 font-bold">Recomeçar a demonstração</h3>
        <p className="mt-1 mb-3 text-texto-suave">Apaga o que você mudou e traz de volta os clientes de exemplo. Só afeta a sua cópia.</p>
        <FormularioAcao acao={recomecarDemonstracao} textoBotao="Apagar minhas mudanças e recomeçar" variante="perigo" irPara="/atendimento" />
      </Dialogo>
    </header>
  );
}
